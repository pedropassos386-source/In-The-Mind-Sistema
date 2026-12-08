import { grantAlphaWallets, validateAlphaAttributes } from "./progression.js";
import { initializeDerivedState } from "./derived.js";
import { assignContentSnapshot, contentKey } from "./content.js";

const ATTRIBUTE_IDS = ["for", "des", "con", "int", "sab", "car"];

export function validateCreationDraft(draft) {
  const errors = [];
  if (!draft?.profile || !["official", "alpha"].includes(draft.profile)) errors.push("Escolha um perfil válido.");
  if (!Number.isInteger(Number(draft?.level)) || Number(draft.level) < 1) errors.push("Nível inicial inválido.");
  if (!String(draft?.identity?.name ?? "").trim()) errors.push("Nome é obrigatório.");
  for (const id of ATTRIBUTE_IDS) {
    if (!Number.isFinite(Number(draft?.attributes?.[id]))) errors.push(`${id.toUpperCase()} deve ser numérico.`);
  }
  let alpha = null;
  if (draft?.profile === "alpha" && errors.length === 0) {
    try {
      alpha = validateAlphaAttributes(draft.attributes);
      if (!alpha.valid) errors.push("Atributos Alfa excedem o orçamento de 27 pontos.");
    } catch (error) { errors.push(error.message); }
  }
  return { valid: errors.length === 0, errors, alpha };
}

export function finalizeCreation({ actorId, system, draft, worldProfile = draft?.profile, availableContent = [], assignmentIds = {}, expectedVersion, transactionId, entryIds, createdBy, worldTime, realTimestamp }) {
  if (system.creationComplete) return { ok: false, reason: "already-complete" };
  const validation = validateCreationDraft(draft);
  if (!validation.valid) return { ok: false, reason: "invalid-draft", errors: validation.errors };
  if (!['official', 'alpha'].includes(worldProfile) || draft.profile !== worldProfile) {
    return { ok: false, reason: "world-profile-mismatch" };
  }
  const selectedKeys = [draft.classRef, draft.raceRef].filter(Boolean);
  const selectedRecords = selectedKeys.map((key) => availableContent.find((record) => contentKey(record) === key && record.status === "published"));
  if (selectedRecords.some((record) => !record)) return { ok: false, reason: "unavailable-content-selection" };
  let progression = system.progression;
  if (draft.profile === "alpha") {
    const grant = grantAlphaWallets({
      actorId, level: Number(draft.level), progression, expectedVersion, transactionId,
      entryIds, createdBy, worldTime, realTimestamp
    });
    if (!grant.ok) return grant;
    progression = grant.progression;
  } else if (Number(expectedVersion) !== Number(progression.version ?? 0)) {
    return { ok: false, reason: "stale-state", progression };
  }
  const attributeUpdates = Object.fromEntries(ATTRIBUTE_IDS.map((id) => [`system.attributes.${id}.value`, Number(draft.attributes[id])]));
  const initializedSystem = structuredClone(system);
  initializedSystem.level = Number(draft.level);
  for (const id of ATTRIBUTE_IDS) initializedSystem.attributes[id].value = Number(draft.attributes[id]);
  const derived = initializeDerivedState(initializedSystem);
  if (!derived.ok) return derived;
  let contentAssignments = structuredClone(system.contentAssignments ?? []);
  for (const record of selectedRecords) {
    const assigned = assignContentSnapshot(contentAssignments, record, {
      assignmentId: assignmentIds[contentKey(record)], assignedBy: createdBy, now: realTimestamp
    });
    if (!assigned.ok) return assigned;
    contentAssignments = assigned.assignments;
  }
  return {
    ok: true,
    update: {
      name: String(draft.identity.name).trim(),
      "system.profile": draft.profile,
      "system.level": Number(draft.level),
      "system.identity": {
        ...system.identity,
        pronouns: String(draft.identity.pronouns ?? ""),
        origin: String(draft.identity.origin ?? ""),
        history: String(draft.identity.history ?? ""),
        objectives: String(draft.identity.objectives ?? "")
      },
      "system.psychology": {
        fears: String(draft.psychology?.fears ?? ""),
        traumas: String(draft.psychology?.traumas ?? ""),
        likes: String(draft.psychology?.likes ?? ""),
        comforts: String(draft.psychology?.comforts ?? "")
      },
      "system.contentSelections": {
        classRef: draft.classRef || "",
        raceRef: draft.raceRef || "",
        subclassRef: draft.subclassRef || "",
        lineageRef: draft.lineageRef || ""
      },
      "system.contentAssignments": contentAssignments,
      ...attributeUpdates,
      ...derived.update,
      "system.progression": progression,
      "system.creationDraft": { ...structuredClone(draft), step: 9 },
      "system.creationComplete": true
    }
  };
}
