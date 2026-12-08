export function actorV5Migration(system = {}) {
  if (Number(system.schemaVersion ?? 1) >= 5) return null;
  return {
    "system.schemaVersion": 5,
    "system.contentAssignments": structuredClone(system.contentAssignments ?? []),
    "system.actionLog": structuredClone(system.actionLog ?? []),
    "system.conditions": structuredClone(system.conditions ?? [])
  };
}

export async function migrateWorldActorsV5() {
  if (!globalThis.game.user.isGM) return { migrated: 0, skipped: "not-gm" };
  let migrated = 0;
  for (const actor of globalThis.game.actors ?? []) {
    const update = actorV5Migration(actor.system);
    if (!update) continue;
    await actor.update(update, { itmAuthority: true });
    migrated += 1;
  }
  return { migrated, skipped: null };
}
