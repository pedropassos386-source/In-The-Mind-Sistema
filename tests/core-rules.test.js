import test from "node:test";
import assert from "node:assert/strict";

import {
  calculateAttributeProficiency,
  calculateInitialSanity,
  calculateMaxSanityPoints,
  calculatePassive
} from "../src/domain/attributes.js";
import { calculateMaxEnergy, recoverEnergy, spendEnergy } from "../src/domain/energy.js";
import {
  aggregateAuxiliaryModifiers,
  resolveAdvantage,
  selectImmediateSupport
} from "../src/domain/modifiers.js";
import { buildTest } from "../src/domain/rolls.js";
import { canUseSkill, trainingPointsForBonus } from "../src/domain/training.js";

test("PA usa piso inclusive abaixo de 10 e HON não possui PA", () => {
  assert.equal(calculateAttributeProficiency("for", 9), -1);
  assert.equal(calculateAttributeProficiency("for", 10), 0);
  assert.equal(calculateAttributeProficiency("for", 30), 10);
  assert.equal(calculateAttributeProficiency("hon", 100), null);
});

test("SAN inicial e PS seguem as fórmulas aprovadas", () => {
  assert.equal(calculateInitialSanity(13, 12), 12);
  assert.equal(calculateMaxSanityPoints(12), 60);
});

test("passivo aplica +5/-5 e cancelamento externo produz normal", () => {
  assert.equal(calculatePassive({ proficiency: 2, trainingBonus: 3, advantage: "advantage" }), 20);
  assert.equal(calculatePassive({ proficiency: 2, trainingBonus: 3, advantage: "disadvantage" }), 10);
  assert.equal(resolveAdvantage({ advantages: 2, disadvantages: 1 }), "normal");
});

test("vantagem e desvantagem alteram os dados e se cancelam", () => {
  assert.match(buildTest({ advantages: 1 }).formula, /^2d20kh/u);
  assert.match(buildTest({ disadvantages: 1 }).formula, /^2d20kl/u);
  assert.match(buildTest({ advantages: 2, disadvantages: 1 }).formula, /^1d20/u);
});

test("A01 limita positivos e negativos separadamente", () => {
  const result = aggregateAuxiliaryModifiers([
    { causeId: "a", value: 2 },
    { causeId: "b", value: 2 },
    { causeId: "c", value: 2 },
    { causeId: "d", value: -2 }
  ]);
  assert.deepEqual(
    { positive: result.positive, negative: result.negative, total: result.total },
    { positive: 3, negative: -2, total: 1 }
  );
});

test("A01 não conta a mesma causa duas vezes entre rolagem e CD", () => {
  const result = aggregateAuxiliaryModifiers([
    { causeId: "preparo", channel: "roll", value: 2 },
    { causeId: "preparo", channel: "difficulty", value: 2 }
  ]);
  assert.equal(result.total, 2);
  assert.equal(result.sources.length, 1);
});

test("somente um suporte imediato é selecionado", () => {
  const supports = [{ id: "apoio-a" }, { id: "apoio-b" }];
  assert.equal(selectImmediateSupport(supports, "apoio-b").id, "apoio-b");
  assert.throws(() => selectImmediateSupport(supports, "ausente"), /não existe/u);
});

test("BT/PT segue progressão sequencial aprovada", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(trainingPointsForBonus), [0, 1, 3, 6, 10, 15]);
});

test("perícia comum bloqueada usa PA; técnica bloqueada não rola", () => {
  const common = { requirement: 14, category: "common" };
  const technique = { requirement: 14, category: "technique" };
  assert.deepEqual(canUseSkill(common, 10), { unlocked: false, canRoll: true, usesTraining: false });
  assert.deepEqual(canUseSkill(technique, 10), { unlocked: false, canRoll: false, usesTraining: false });
});

test("Resistir nunca soma BT diretamente", () => {
  const testData = buildTest({ proficiency: 2, trainingBonus: 5, pir: 3, kind: "resist" });
  assert.equal(testData.parts.trainingBonus, 0);
  assert.equal(testData.bonus, 5);
});

test("PEN máximo reproduz o caso obrigatório", () => {
  assert.equal(calculateMaxEnergy({ constitution: 14, level: 3, vigorTraining: 2, bonus: 0 }), 23);
});

test("entrada em dívida aplica sobretaxa uma vez", () => {
  assert.deepEqual(spendEnergy(2, 3), {
    before: 2,
    cost: 3,
    surcharge: 5,
    after: -6,
    enteredDebt: true
  });
  assert.deepEqual(spendEnergy(-6, 2), {
    before: -6,
    cost: 2,
    surcharge: 0,
    after: -8,
    enteredDebt: false
  });
});

test("recuperação PEN paga dívida antes do saldo positivo", () => {
  assert.equal(recoverEnergy(-8, 12).after, 4);
});
