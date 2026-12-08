import { grantAlphaWallets } from "./progression.js";

function targetLevel(value) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) throw new RangeError("Nível deve ser inteiro e no mínimo 1.");
  return parsed;
}

export function changeLevel({ actorId, system, target, expectedVersion, transactionId, entryIds, createdBy, worldTime, realTimestamp }) {
  const nextLevel = targetLevel(target);
  const previousLevel = targetLevel(system.level ?? 1);
  const actualVersion = Number(system.progression?.version ?? 0);
  if (Number(expectedVersion) !== actualVersion) {
    return { ok: false, reason: "stale-state", expectedVersion, actualVersion };
  }
  if ((system.progression?.ledger ?? []).some((entry) => entry.transactionId === transactionId)) {
    return { ok: false, reason: "duplicate" };
  }
  if (nextLevel === previousLevel) return { ok: false, reason: "unchanged-level" };
  if (nextLevel < previousLevel) return { ok: false, reason: "level-reversal-requires-explicit-tool" };

  let progression = structuredClone(system.progression);
  if (system.profile === "alpha") {
    const grant = grantAlphaWallets({
      actorId,
      level: nextLevel,
      progression,
      expectedVersion,
      transactionId,
      entryIds,
      createdBy,
      worldTime,
      realTimestamp
    });
    if (!grant.ok) return grant;
    progression = grant.progression;
  } else {
    progression.version = actualVersion + 1;
  }
  progression.milestones = [
    ...(progression.milestones ?? []),
    {
      id: `level:${transactionId}`,
      transactionId,
      type: "level-change",
      from: previousLevel,
      to: nextLevel,
      profile: system.profile,
      createdBy,
      worldTime,
      realTimestamp
    }
  ];
  return { ok: true, previousLevel, nextLevel, progression };
}
