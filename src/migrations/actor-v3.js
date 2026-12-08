export function actorV3Migration(system = {}) {
  if (Number(system.schemaVersion ?? 1) >= 3) return null;
  return {
    "system.schemaVersion": 3,
    "system.progression.version": Number(system.progression?.version ?? 0),
    "system.creationDraft": system.creationDraft ?? {
      step: 1,
      profile: system.profile ?? "official",
      level: Number(system.level ?? 1),
      identity: structuredClone(system.identity ?? {}),
      attributes: Object.fromEntries(Object.entries(system.attributes ?? {}).map(([id, data]) => [id, Number(data.value ?? 0)]))
    }
  };
}

export async function migrateWorldActorsV3() {
  if (!globalThis.game.user.isGM) return { migrated: 0, skipped: "not-gm" };
  let migrated = 0;
  for (const actor of globalThis.game.actors ?? []) {
    const update = actorV3Migration(actor.system);
    if (!update) continue;
    await actor.update(update, { itmAuthority: true });
    migrated += 1;
  }
  return { migrated, skipped: null };
}
