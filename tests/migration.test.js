import test from "node:test";
import assert from "node:assert/strict";

import { actorV2Migration } from "../src/migrations/actor-v2.js";
import { actorV3Migration } from "../src/migrations/actor-v3.js";

test("migração v2 é idempotente e não concede pontos", () => {
  const update = actorV2Migration({ schemaVersion: 1 });
  assert.equal(update["system.schemaVersion"], 2);
  assert.deepEqual(update["system.progression"].wallets.pt, { received: 0, spent: 0 });
  assert.equal(update["system.progression"].ledger.length, 0);
  assert.equal(actorV2Migration({ schemaVersion: 2 }), null);
});

test("migração v3 adiciona versão otimista e rascunho retomável", () => {
  const update = actorV3Migration({ schemaVersion: 2, level: 2, profile: "alpha", identity: { origin: "Vale" }, attributes: { for: { value: 14 } }, progression: {} });
  assert.equal(update["system.schemaVersion"], 3);
  assert.equal(update["system.progression.version"], 0);
  assert.equal(update["system.creationDraft"].profile, "alpha");
  assert.equal(actorV3Migration({ schemaVersion: 3 }), null);
});
