import { getTrainingRank } from "./training.js";

function availablePt(progression) {
  const wallet = progression?.wallets?.pt ?? { received: 0, spent: 0 };
  return Number(wallet.received ?? 0) - Number(wallet.spent ?? 0);
}

function transactionSeen(progression, transactionId) {
  return (progression?.ledger ?? []).some((entry) => entry.transactionId === transactionId);
}

function assertFresh(progression, expectedVersion) {
  const actual = Number(progression?.version ?? 0);
  if (Number(expectedVersion) !== actual) return { ok: false, reason: "stale-state", expectedVersion, actualVersion: actual };
  return null;
}

export function previewSkillPromotion({ definition, skill, attributeValue, progression, targetBt }) {
  if (!definition || !skill) return { ok: false, reason: "missing-skill" };
  const currentBt = Number(skill.bt ?? 0);
  const desired = Number(targetBt ?? currentBt + 1);
  if (!Number.isInteger(desired) || desired !== currentBt + 1 || desired > 5) {
    return { ok: false, reason: "invalid-promotion", currentBt, targetBt: desired };
  }
  const unlocked = Number(attributeValue) >= Number(definition.requirement);
  if (!unlocked) {
    return {
      ok: false,
      reason: definition.category === "technique" ? "technique-locked" : "skill-locked",
      currentBt,
      targetBt: desired,
      requirement: definition.requirement,
      attributeValue: Number(attributeValue)
    };
  }
  const rank = getTrainingRank(desired);
  const before = availablePt(progression);
  const cost = rank.stepCost;
  return {
    ok: before >= cost,
    reason: before >= cost ? null : "insufficient-funds",
    currentBt,
    targetBt: desired,
    cost,
    before,
    after: before - cost,
    rankName: rank.name,
    progressionVersion: Number(progression?.version ?? 0)
  };
}

export function promoteSkill({ definition, skills, attributes, progression, targetBt, expectedVersion, transaction }) {
  if (!transaction?.entryId || !transaction?.transactionId || !transaction?.createdBy) {
    throw new TypeError("Promoção exige entryId, transactionId e createdBy.");
  }
  if (transactionSeen(progression, transaction.transactionId)) {
    return { ok: false, reason: "duplicate", skills, progression };
  }
  const stale = assertFresh(progression, expectedVersion);
  if (stale) return { ...stale, skills, progression };
  const skill = skills?.[definition.id];
  const preview = previewSkillPromotion({
    definition,
    skill,
    attributeValue: attributes?.[definition.attribute]?.value ?? attributes?.[definition.attribute],
    progression,
    targetBt
  });
  if (!preview.ok) return { ...preview, skills, progression };
  const wallet = progression.wallets.pt;
  const entry = {
    ...transaction,
    wallet: "pt",
    delta: -preview.cost,
    reason: `Treinamento ${definition.name}: BT ${preview.currentBt} → ${preview.targetBt}`,
    sourceId: `skill:${definition.id}`,
    grantKey: `skill:${definition.id}:bt:${preview.targetBt}`,
    fromBt: preview.currentBt,
    toBt: preview.targetBt,
    level: transaction.level,
    source: transaction.source ?? "character-sheet"
  };
  return {
    ok: true,
    reason: null,
    preview,
    skills: { ...skills, [definition.id]: { ...skill, bt: preview.targetBt } },
    progression: {
      ...progression,
      version: Number(progression.version ?? 0) + 1,
      wallets: { ...progression.wallets, pt: { ...wallet, spent: Number(wallet.spent ?? 0) + preview.cost } },
      ledger: [...(progression.ledger ?? []), entry]
    }
  };
}

export function reverseSkillPromotion({ definition, skills, progression, expectedVersion, transaction }) {
  if (!transaction?.entryId || !transaction?.transactionId || !transaction?.createdBy) {
    throw new TypeError("Estorno exige entryId, transactionId e createdBy.");
  }
  if (transactionSeen(progression, transaction.transactionId)) {
    return { ok: false, reason: "duplicate", skills, progression };
  }
  const stale = assertFresh(progression, expectedVersion);
  if (stale) return { ...stale, skills, progression };
  const reversals = new Set((progression.ledger ?? []).map(({ reversalOf }) => reversalOf).filter(Boolean));
  const original = [...(progression.ledger ?? [])].reverse().find((entry) =>
    entry.sourceId === `skill:${definition.id}` && entry.delta < 0 && !reversals.has(entry.entryId));
  if (!original) return { ok: false, reason: "nothing-to-reverse", skills, progression };
  const skill = skills?.[definition.id];
  if (Number(skill?.bt) !== Number(original.toBt)) {
    return { ok: false, reason: "historical-state-mismatch", skills, progression };
  }
  const refund = Math.abs(Number(original.delta));
  const wallet = progression.wallets.pt;
  const reversal = {
    ...transaction,
    wallet: "pt",
    delta: refund,
    reason: `Estorno: ${original.reason}`,
    sourceId: original.sourceId,
    grantKey: `reversal:${original.entryId}`,
    reversalOf: original.entryId,
    fromBt: original.toBt,
    toBt: original.fromBt,
    source: transaction.source ?? "gm-reversal"
  };
  return {
    ok: true,
    reason: null,
    refunded: refund,
    skills: { ...skills, [definition.id]: { ...skill, bt: original.fromBt } },
    progression: {
      ...progression,
      version: Number(progression.version ?? 0) + 1,
      wallets: { ...progression.wallets, pt: { ...wallet, spent: Math.max(0, Number(wallet.spent ?? 0) - refund) } },
      ledger: [...progression.ledger, reversal]
    }
  };
}
