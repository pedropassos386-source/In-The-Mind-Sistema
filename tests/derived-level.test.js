import test from "node:test";
import assert from "node:assert/strict";

import { initializeDerivedState, recalculateDerivedState } from "../src/domain/derived.js";
import { changeLevel } from "../src/domain/level.js";

function system() {
  return {
    profile: "alpha",
    level: 1,
    derivedInitialized: false,
    attributes: {
      int: { value: 14 }, sab: { value: 12 }, san: { value: 10 }, con: { value: 14 }
    },
    skills: { vigor: { bt: 2 } },
    energyBonus: 0,
    resources: {
      pv: { value: 7, max: 10 },
      ps: { value: 4, max: 50 },
      pen: { value: -8, max: 10 }
    },
    progression: {
      version: 0,
      wallets: Object.fromEntries(["pt", "psv", "pcl", "prc", "pch"].map((id) => [id, { received: 0, spent: 0 }])),
      ledger: [], acquiredNodes: [], milestones: []
    }
  };
}

test("inicialização acontece uma vez e recálculo nunca cura PS ou dívida PEN", () => {
  const source = system();
  const initialized = initializeDerivedState(source);
  assert.equal(initialized.ok, true);
  assert.equal(initialized.update["system.attributes.san.value"], 13);
  assert.equal(initialized.update["system.resources.ps.value"], 65);
  assert.equal(initializeDerivedState({ ...source, derivedInitialized: true }).reason, "already-initialized");

  const recalculated = recalculateDerivedState(source);
  assert.equal(recalculated.update["system.resources.ps.value"], 4);
  assert.equal(recalculated.update["system.resources.pen.value"], -8);
  assert.equal(recalculated.update["system.resources.pv.value"], 7);
});

test("evolução Alfa usa marco único e cobre níveis 5, 10, 15 e 20", () => {
  for (const target of [5, 10, 15, 20]) {
    const result = changeLevel({
      actorId: "a",
      system: system(),
      target,
      expectedVersion: 0,
      transactionId: `level-${target}`,
      entryIds: Object.fromEntries(["pt", "psv", "pcl", "prc", "pch"].map((id) => [id, `${id}-${target}`])),
      createdBy: "gm",
      worldTime: 10,
      realTimestamp: 20
    });
    assert.equal(result.ok, true);
    assert.equal(result.nextLevel, target);
    assert.equal(result.progression.milestones.at(-1).to, target);
    assert.equal(result.progression.wallets.pch.received, 0);
  }
  assert.throws(() => changeLevel({
    actorId: "a", system: system(), target: 0, expectedVersion: 0, transactionId: "bad"
  }), /Nível/u);
});
