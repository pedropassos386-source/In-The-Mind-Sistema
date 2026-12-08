function legacyTrainingPoints(value) {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
}

export function actorV4Migration(system = {}, actorId = "unknown") {
  if (Number(system.schemaVersion ?? 1) >= 4) return null;
  const progression = structuredClone(system.progression ?? {});
  progression.version = Number(progression.version ?? 0);
  progression.wallets ??= {};
  progression.wallets.pt ??= { received: 0, spent: 0 };
  progression.ledger ??= [];
  progression.milestones ??= [];
  const legacy = legacyTrainingPoints(system.trainingPoints);
  const grantKey = `${actorId}:pt:legacy-v4`;
  if (legacy > 0 && !progression.ledger.some((entry) => entry.grantKey === grantKey)) {
    progression.wallets.pt.received = Number(progression.wallets.pt.received ?? 0) + legacy;
    progression.ledger.push({
      entryId: `${grantKey}:entry`,
      transactionId: `${grantKey}:transaction`,
      grantKey,
      actorId,
      wallet: "pt",
      delta: legacy,
      reason: "Migração do saldo PT legado",
      sourceId: "migration.actor-v4",
      createdBy: "migration",
      realTimestamp: 0
    });
    progression.version += 1;
  }
  return {
    "system.schemaVersion": 4,
    "system.progression": progression,
    "system.legacyTrainingPointsBackup": legacy,
    "system.trainingPoints": 0,
    "system.derivedInitialized": Boolean(system.derivedInitialized ?? system.creationComplete)
  };
}

export async function migrateWorldActorsV4() {
  if (!globalThis.game.user.isGM) return { migrated: 0, skipped: "not-gm" };
  let migrated = 0;
  for (const actor of globalThis.game.actors ?? []) {
    const update = actorV4Migration(actor.system, actor.id);
    if (!update) continue;
    await actor.update(update, { itmAuthority: true });
    migrated += 1;
  }
  return { migrated, skipped: null };
}
