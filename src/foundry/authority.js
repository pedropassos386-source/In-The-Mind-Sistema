import { SYSTEM_ID } from "../domain/catalog.js";
import { validateStudioDefinition } from "../domain/studio.js";
import { executeActorCommand } from "../engine/authority.js";
import { actorAssignedContent, resolvePublishedContent, worldContentCatalog } from "./content.js";

const CHANNEL = `system.${SYSTEM_ID}`;
const actorQueues = new Map();

function primaryActiveGM() {
  return [...globalThis.game.users]
    .filter((user) => user.active && user.isGM)
    .sort((a, b) => String(a.id).localeCompare(String(b.id)))[0] ?? null;
}

async function loadTree() {
  const response = await fetch(`systems/${SYSTEM_ID}/data/studio/survival-tree.json`);
  return response.json();
}

async function executeAsGM(command) {
  if (!globalThis.game.user.isGM) return { ok: false, reason: "gm-required" };
  const actor = globalThis.game.actors.get(command.actorId);
  if (!actor) return { ok: false, reason: "unknown-actor" };
  let tree = null;
  let contentRecord = null;
  let abilityRecord = null;
  if (command.type.startsWith("node.")) {
    const assigned = actorAssignedContent(actor, "tree").find(({ reference }) =>
      !command.assignmentId || reference.assignmentId === command.assignmentId);
    if (assigned) {
      tree = {
        ...assigned.record.definition,
        contentRef: {
          definitionId: assigned.record.definitionId,
          definitionVersion: assigned.record.definitionVersion
        }
      };
    } else if (globalThis.game.settings.get(SYSTEM_ID, "enableDemoContent")) {
      tree = await loadTree();
    }
  }
  if (command.type === "content.assign") {
    contentRecord = resolvePublishedContent({
      definitionId: command.definitionId,
      definitionVersion: command.definitionVersion
    })?.record ?? null;
  }
  if (command.type === "ability.execute") {
    const assigned = actorAssignedContent(actor, "ability").find(({ reference }) =>
      reference.assignmentId === command.assignmentId);
    abilityRecord = assigned?.record ?? null;
  }
  const result = executeActorCommand({
    command,
    actorSystem: actor.system,
    authority: {
      isGM: true,
      userId: globalThis.game.user.id,
      worldTime: globalThis.game.time.worldTime
    },
    worldProfile: globalThis.game.settings.get(SYSTEM_ID, "ruleProfile"),
    availableContent: worldContentCatalog({ status: "published" }).map(({ record }) => record),
    tree,
    contentRecord,
    abilityRecord,
    idFactory: () => globalThis.foundry.utils.randomID()
  });
  if (result.ok) {
    try {
      await actor.update(result.update, { itmAuthority: true });
    } catch (_error) {
      return { ok: false, reason: "write-failed" };
    }
  }
  return result;
}

function enqueueAsGM(command) {
  const previous = actorQueues.get(command.actorId) ?? Promise.resolve();
  const next = previous.catch(() => undefined).then(() => executeAsGM(command));
  actorQueues.set(command.actorId, next);
  next.finally(() => {
    if (actorQueues.get(command.actorId) === next) actorQueues.delete(command.actorId);
  });
  return next;
}

export function hasDirectTrainingMutation(changes) {
  if (changes?.system?.skills && Object.values(changes.system.skills).some((skill) => skill && Object.hasOwn(skill, "bt"))) return true;
  return Object.keys(changes ?? {}).some((path) => /^system\.skills\.[^.]+\.bt$/u.test(path));
}

const PROTECTED_PATHS = Object.freeze([
  "system.level", "system.profile", "system.trainingPoints", "system.attributes",
  "system.resources", "system.progression", "system.skills", "system.energyBonus",
  "system.creationComplete", "system.creationDraft", "system.derivedInitialized"
]);

function changedPaths(value, prefix = "") {
  const paths = [];
  for (const [key, child] of Object.entries(value ?? {})) {
    const path = prefix ? `${prefix}.${key}` : key;
    paths.push(path);
    if (child && typeof child === "object" && !Array.isArray(child)) paths.push(...changedPaths(child, path));
  }
  return paths;
}

export function hasProtectedActorMutation(changes) {
  return changedPaths(changes).some((path) => PROTECTED_PATHS.some((protectedPath) =>
    path === protectedPath || path.startsWith(`${protectedPath}.`)));
}

export async function requestAuthoritativeCommand(command) {
  const request = {
    ...command,
    requestId: command.requestId ?? globalThis.foundry.utils.randomID(),
    transactionId: command.transactionId ?? globalThis.foundry.utils.randomID(),
    requesterId: globalThis.game.user.id
  };
  if (!globalThis.game.user.isGM) return { ok: false, reason: primaryActiveGM() ? "gm-local-approval-required" : "gm-offline" };
  return enqueueAsGM(request);
}

export function registerAuthoritySocket() {
  globalThis.game.socket.on(CHANNEL, () => undefined);
}

export async function publishDefinitionAsGM(definition) {
  if (!globalThis.game.user.isGM) return { ok: false, reason: "gm-required" };
  const validation = validateStudioDefinition(definition);
  if (!validation.valid) return { ok: false, reason: "invalid-definition", errors: validation.errors };
  const existing = globalThis.game.items.find((item) =>
    item.type === "contentDefinition" && item.system.definitionId === definition.id &&
    Number(item.system.definitionVersion) === Number(definition.version));
  if (existing) return { ok: false, reason: "duplicate-version" };
  const item = await globalThis.Item.create({
    name: definition.name,
    type: "contentDefinition",
    ownership: { default: 0 },
    system: {
      status: "published",
      sourceRule: definition.status ?? "delegated-design",
      description: definition.description ?? "",
      definitionId: definition.id,
      definitionVersion: definition.version,
      contentType: definition.contentType ?? "ability",
      payload: structuredClone(definition)
    }
  });
  return { ok: true, itemId: item.id };
}
