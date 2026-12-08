export function actorV6Migration(system = {}) {
  if (Number(system.schemaVersion ?? 1) >= 6) return null;
  return {
    "system.schemaVersion": 6,
    "system.psychology": structuredClone(system.psychology ?? { fears: "", traumas: "", likes: "", comforts: "" }),
    "system.contentSelections": structuredClone(system.contentSelections ?? { classRef: "", raceRef: "", subclassRef: "", lineageRef: "" })
  };
}

export async function migrateWorldActorsV6() {
  if (!globalThis.game.user.isGM) return { migrated: 0, skipped: "not-gm" };
  let migrated = 0;
  for (const actor of globalThis.game.actors ?? []) {
    const update = actorV6Migration(actor.system);
    if (!update) continue;
    await actor.update(update, { itmAuthority: true });
    migrated += 1;
  }
  return { migrated, skipped: null };
}
