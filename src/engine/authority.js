import { acquireNode, reverseNodeAcquisition } from "../domain/acquisition.js";
import { SKILLS } from "../domain/catalog.js";
import { grantAlphaWallets } from "../domain/progression.js";
import { promoteSkill, reverseSkillPromotion } from "../domain/skill-progression.js";
import { finalizeCreation } from "../domain/creation.js";
import { changeLevel } from "../domain/level.js";
import { recalculateDerivedState } from "../domain/derived.js";
import { assignContentSnapshot } from "../domain/content.js";
import { executeAbility } from "./ability.js";

export const AUTHORITATIVE_COMMANDS = Object.freeze([
  "alpha.grant", "skill.promote", "skill.reverse", "node.acquire", "node.reverse",
  "creation.finalize", "level.set", "derived.recalculate", "content.assign", "ability.execute", "content.publish"
]);

function metadata(command, authority, idFactory, now) {
  return {
    entryId: idFactory(),
    transactionId: command.transactionId,
    actorId: command.actorId,
    createdBy: authority.userId,
    level: command.level,
    source: command.source ?? "authoritative-command",
    requestedBy: command.requesterId ?? authority.userId,
    worldTime: authority.worldTime,
    realTimestamp: now()
  };
}

export function executeActorCommand({ command, actorSystem, authority, tree, contentRecord, abilityRecord, availableContent, worldProfile, idFactory, now = Date.now }) {
  if (!authority?.isGM) return { ok: false, reason: "gm-required" };
  if (!AUTHORITATIVE_COMMANDS.includes(command?.type) || command.type === "content.publish") {
    return { ok: false, reason: "unsupported-command" };
  }
  const transaction = metadata(command, authority, idFactory, now);
  if (command.type === "creation.finalize") {
    return finalizeCreation({
      actorId: command.actorId,
      system: actorSystem,
      draft: command.draft,
      worldProfile,
      availableContent,
      assignmentIds: Object.fromEntries((availableContent ?? []).map((record) => [`${record.definitionId}@${record.definitionVersion}`, idFactory()])),
      expectedVersion: command.expectedVersion,
      transactionId: command.transactionId,
      entryIds: Object.fromEntries(["pt", "psv", "pcl", "prc", "pch"].map((wallet) => [wallet, idFactory()])),
      createdBy: authority.userId,
      worldTime: authority.worldTime,
      realTimestamp: now()
    });
  }
  if (command.type === "level.set") {
    const result = changeLevel({
      actorId: command.actorId,
      system: actorSystem,
      target: command.targetLevel,
      expectedVersion: command.expectedVersion,
      transactionId: command.transactionId,
      entryIds: Object.fromEntries(["pt", "psv", "pcl", "prc", "pch"].map((wallet) => [wallet, idFactory()])),
      createdBy: authority.userId,
      worldTime: authority.worldTime,
      realTimestamp: now()
    });
    if (!result.ok) return result;
    const recalculated = recalculateDerivedState({ ...actorSystem, level: result.nextLevel });
    return {
      ...result,
      update: {
        "system.level": result.nextLevel,
        "system.progression": result.progression,
        ...recalculated.update
      }
    };
  }
  if (command.type === "derived.recalculate") {
    const result = recalculateDerivedState(actorSystem);
    return { ...result, update: result.update };
  }
  if (command.type === "content.assign") {
    const actualVersion = Number(actorSystem.progression?.version ?? 0);
    if (Number(command.expectedVersion) !== actualVersion) return { ok: false, reason: "stale-state", actualVersion };
    if (!contentRecord) return { ok: false, reason: "content-not-found" };
    const assigned = assignContentSnapshot(actorSystem.contentAssignments ?? [], contentRecord, {
      assignmentId: idFactory(),
      assignedBy: authority.userId,
      now: now()
    });
    if (!assigned.ok) return assigned;
    const progression = {
      ...actorSystem.progression,
      version: actualVersion + 1,
      milestones: [...(actorSystem.progression?.milestones ?? []), {
        id: `content:${command.transactionId}`,
        transactionId: command.transactionId,
        type: "content-assignment",
        assignmentId: assigned.reference.assignmentId,
        contentType: assigned.reference.contentType,
        createdBy: authority.userId,
        worldTime: authority.worldTime,
        realTimestamp: now()
      }]
    };
    return {
      ok: true,
      reference: assigned.reference,
      update: { "system.contentAssignments": assigned.assignments, "system.progression": progression }
    };
  }
  if (command.type === "ability.execute") {
    const actualVersion = Number(actorSystem.progression?.version ?? 0);
    if (Number(command.expectedVersion) !== actualVersion) return { ok: false, reason: "stale-state", actualVersion };
    if (!abilityRecord || abilityRecord.status !== "published") return { ok: false, reason: "ability-not-published" };
    if ((actorSystem.actionLog ?? []).some((entry) => entry.transactionId === command.transactionId)) {
      return { ok: false, reason: "duplicate" };
    }
    const execution = executeAbility(abilityRecord.definition, {
      resources: actorSystem.resources,
      conditions: actorSystem.conditions ?? []
    }, { references: command.references ?? {} });
    if (!execution.ok) return { ok: false, reason: "execution-failed", execution };
    const progression = { ...actorSystem.progression, version: actualVersion + 1 };
    const action = {
      transactionId: command.transactionId,
      type: "ability",
      assignmentId: command.assignmentId,
      definitionId: abilityRecord.definitionId,
      definitionVersion: abilityRecord.definitionVersion,
      createdBy: authority.userId,
      worldTime: authority.worldTime,
      realTimestamp: now(),
      outcome: "applied"
    };
    return {
      ok: true,
      execution,
      update: {
        "system.resources": execution.after.resources,
        "system.conditions": execution.after.conditions,
        "system.actionLog": [...(actorSystem.actionLog ?? []), action],
        "system.progression": progression
      }
    };
  }
  if (command.type === "alpha.grant") {
    const entryIds = Object.fromEntries(["pt", "psv", "pcl", "prc", "pch"].map((wallet) => [wallet, idFactory()]));
    const result = grantAlphaWallets({
      actorId: command.actorId,
      level: actorSystem.level,
      progression: actorSystem.progression,
      expectedVersion: command.expectedVersion,
      transactionId: command.transactionId,
      entryIds,
      createdBy: authority.userId,
      worldTime: authority.worldTime,
      realTimestamp: now()
    });
    return result.ok ? { ...result, update: { "system.progression": result.progression } } : result;
  }
  if (command.type.startsWith("skill.")) {
    const definition = SKILLS.find(({ id }) => id === command.skillId);
    if (!definition) return { ok: false, reason: "unknown-skill" };
    const args = {
      definition,
      skills: actorSystem.skills,
      attributes: actorSystem.attributes,
      progression: actorSystem.progression,
      expectedVersion: command.expectedVersion,
      transaction
    };
    const result = command.type === "skill.promote"
      ? promoteSkill({ ...args, targetBt: command.targetBt })
      : reverseSkillPromotion(args);
    return result.ok ? {
      ...result,
      update: {
        [`system.skills.${definition.id}.bt`]: result.skills[definition.id].bt,
        "system.progression": result.progression
      }
    } : result;
  }
  const node = tree?.nodes?.find(({ id }) => id === command.nodeId);
  if (!node) return { ok: false, reason: "unknown-node" };
  const namespace = tree.contentRef
    ? `${tree.contentRef.definitionId}@${tree.contentRef.definitionVersion}:`
    : "";
  const runtimeNodes = tree.nodes.map((candidate) => ({
    ...candidate,
    namespace,
    storageId: `${namespace}${candidate.id}`
  }));
  const runtimeNode = runtimeNodes.find(({ id }) => id === command.nodeId);
  const args = {
    node: {
      ...runtimeNode,
      wallet: tree.wallet,
      contentRef: tree.contentRef,
      version: tree.contentRef?.definitionVersion ?? node.version
    },
    nodes: runtimeNodes,
    progression: actorSystem.progression,
    expectedVersion: command.expectedVersion,
    transaction
  };
  const result = command.type === "node.acquire"
    ? acquireNode({
      ...args,
      level: actorSystem.level,
      attributes: Object.fromEntries(Object.entries(actorSystem.attributes).map(([id, data]) => [id, data.value])),
      gmApproved: true
    })
    : reverseNodeAcquisition(args);
  return result.ok ? { ...result, update: { "system.progression": result.progression } } : result;
}
