import test from "node:test";
import assert from "node:assert/strict";

import { actorV2Migration } from "../src/migrations/actor-v2.js";
import { actorV3Migration } from "../src/migrations/actor-v3.js";
import { actorV4Migration } from "../src/migrations/actor-v4.js";
import { actorV5Migration } from "../src/migrations/actor-v5.js";
import { actorV6Migration } from "../src/migrations/actor-v6.js";

test("migração v2 é idempotente e não concede pontos", () => {
  const update = actorV2Migration({ schemaVersion: 1 });
  assert.equal(update["system.schemaVersion"], 2);
  assert.deepEqual(update["system.progression"].wallets.pt, { received: 0, spent: 0 });
  assert.equal(update["system.progression"].ledger.length, 0);
  assert.equal(actorV2Migration({ schemaVersion: 2 }), null);
});

test("migração v6 adiciona seleção e psicologia sem escolher conteúdo", () => {
  const update = actorV6Migration({ schemaVersion: 5 });
  assert.equal(update["system.schemaVersion"], 6);
  assert.equal(update["system.contentSelections"].classRef, "");
  assert.equal(update["system.psychology"].fears, "");
  assert.equal(actorV6Migration({ schemaVersion: 6 }), null);
});

test("migração v5 adiciona referências de conteúdo e log sem alterar recursos", () => {
  const update = actorV5Migration({ schemaVersion: 4, resources: { pen: { value: -8 } } });
  assert.equal(update["system.schemaVersion"], 5);
  assert.deepEqual(update["system.contentAssignments"], []);
  assert.deepEqual(update["system.actionLog"], []);
  assert.equal(Object.keys(update).some((key) => key.includes("resources")), false);
  assert.equal(actorV5Migration({ schemaVersion: 5 }), null);
});

test("migração v4 preserva backup e move PT legado uma única vez", () => {
  const update = actorV4Migration({
    schemaVersion: 3,
    trainingPoints: 7,
    creationComplete: true,
    progression: {
      version: 2,
      wallets: { pt: { received: 4, spent: 1 } },
      ledger: [],
      milestones: []
    }
  }, "actor-1");
  assert.equal(update["system.schemaVersion"], 4);
  assert.equal(update["system.legacyTrainingPointsBackup"], 7);
  assert.deepEqual(update["system.progression"].wallets.pt, { received: 11, spent: 1 });
  assert.equal(update["system.progression"].ledger[0].grantKey, "actor-1:pt:legacy-v4");
  assert.equal(update["system.derivedInitialized"], true);
  assert.equal(actorV4Migration({ schemaVersion: 4 }, "actor-1"), null);
});

test("migração v3 adiciona versão otimista e rascunho retomável", () => {
  const update = actorV3Migration({ schemaVersion: 2, level: 2, profile: "alpha", identity: { origin: "Vale" }, attributes: { for: { value: 14 } }, progression: {} });
  assert.equal(update["system.schemaVersion"], 3);
  assert.equal(update["system.progression.version"], 0);
  assert.equal(update["system.creationDraft"].profile, "alpha");
  assert.equal(actorV3Migration({ schemaVersion: 3 }), null);
});
