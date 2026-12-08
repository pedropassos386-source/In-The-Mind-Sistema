const EMPTY_WALLET = Object.freeze({ received: 0, spent: 0 });

export function actorV2Migration(system = {}) {
  if (Number(system.schemaVersion ?? 1) >= 2) return null;
  return {
    "system.schemaVersion": 2,
    "system.profile": system.profile ?? "official",
    "system.creationComplete": system.creationComplete ?? false,
    "system.identity": system.identity ?? { pronouns: "", origin: "", history: "", objectives: "" },
    "system.progression": system.progression ?? {
      version: 0,
      wallets: {
        pt: { ...EMPTY_WALLET }, psv: { ...EMPTY_WALLET }, pcl: { ...EMPTY_WALLET },
        prc: { ...EMPTY_WALLET }, pch: { ...EMPTY_WALLET }
      },
      ledger: [], acquiredNodes: [], milestones: []
    }
  };
}

export async function migrateWorldActors() {
  if (!globalThis.game.user.isGM) return { migrated: 0, skipped: "not-gm" };
  let migrated = 0;
  for (const actor of globalThis.game.actors ?? []) {
    const update = actorV2Migration(actor.system);
    if (!update) continue;
    await actor.update(update);
    migrated += 1;
  }
  return { migrated, skipped: null };
}
