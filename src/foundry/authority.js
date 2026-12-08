import { SYSTEM_ID } from "../domain/catalog.js";
import { validateStudioDefinition } from "../domain/studio.js";
import { executeActorCommand } from "../engine/authority.js";

const CHANNEL = `system.${SYSTEM_ID}`;
const PLAYER_COMMANDS = new Set(["skill.promote", "node.acquire"]);
const pending = new Map();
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
  const tree = command.type.startsWith("node.") ? await loadTree() : null;
  const result = executeActorCommand({
    command,
    actorSystem: actor.system,
    authority: {
      isGM: true,
      userId: globalThis.game.user.id,
      worldTime: globalThis.game.time.worldTime
    },
    tree,
    idFactory: () => globalThis.foundry.utils.randomID()
  });
  if (result.ok) await actor.update(result.update, { itmAuthority: true });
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

export async function requestAuthoritativeCommand(command) {
  const request = {
    ...command,
    requestId: command.requestId ?? globalThis.foundry.utils.randomID(),
    transactionId: command.transactionId ?? globalThis.foundry.utils.randomID(),
    requesterId: globalThis.game.user.id
  };
  if (globalThis.game.user.isGM) return enqueueAsGM(request);
  if (!PLAYER_COMMANDS.has(request.type)) return { ok: false, reason: "gm-local-command-required" };
  if (!primaryActiveGM()) return { ok: false, reason: "gm-offline" };
  return new Promise((resolve) => {
    const timer = globalThis.setTimeout(() => {
      pending.delete(request.requestId);
      resolve({ ok: false, reason: "authority-timeout" });
    }, 10000);
    pending.set(request.requestId, (result) => {
      globalThis.clearTimeout(timer);
      resolve(result);
    });
    globalThis.game.socket.emit(CHANNEL, { kind: "request", request });
  });
}

export function registerAuthoritySocket() {
  globalThis.game.socket.on(CHANNEL, async (message) => {
    if (message?.kind === "response" && message.recipientId === globalThis.game.user.id) {
      const resolve = pending.get(message.requestId);
      if (resolve) {
        pending.delete(message.requestId);
        resolve(message.result);
      }
      return;
    }
    if (message?.kind !== "request" || !globalThis.game.user.isGM) return;
    if (primaryActiveGM()?.id !== globalThis.game.user.id) return;
    if (!PLAYER_COMMANDS.has(message.request?.type)) return;
    const result = await enqueueAsGM(message.request);
    globalThis.game.socket.emit(CHANNEL, {
      kind: "response",
      requestId: message.request.requestId,
      recipientId: message.request.requesterId,
      result
    });
  });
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
