import test from "node:test";
import assert from "node:assert/strict";

import { applySanityLoss, resolveHorror, sanityState } from "../src/domain/sanity.js";
import { advanceReserve, resolveRest } from "../src/domain/rest.js";
import { applyWear, repairItem } from "../src/domain/equipment.js";
import { eventDieForContext, resolveEventTable, selectEventTrigger, validateEventTable } from "../src/domain/events.js";

test("SAN respeita limiares, perdas de horror e colapso sem reaplicação", () => {
  assert.deepEqual([80, 60, 30, 1, 0].map((value) => sanityState(value, 100)), ["balanced", "uneasy", "shaken", "fragile", "collapse"]);
  assert.deepEqual(resolveHorror(5, false), { grade: 5, dc: 30, loss: 30 });
  assert.equal(applySanityLoss(5, 8).enteredCollapse, true);
  assert.equal(applySanityLoss(0, 8, { wasAtZero: true }).enteredCollapse, false);
});

test("descanso não recupera PS e usa fórmulas aprovadas de PV", () => {
  const short = resolveRest({ type: "short", pv: 4, maximumPv: 20, conProficiency: 2, recoveryTraining: 1, exhaustion: 2, energy: -8, energyRecovery: 12 });
  assert.equal(short.after.pv, 9);
  assert.equal(short.after.energy, 4);
  assert.equal(short.sanityRecovered, 0);
  const long = resolveRest({ type: "long-adequate", pv: 1, maximumPv: 20, conProficiency: 2, recoveryTraining: 1, exhaustion: 2, energy: 0 });
  assert.deepEqual({ pv: long.after.pv, exhaustion: long.after.exhaustion }, { pv: 14, exhaustion: 1 });
});

test("reservas suportam taxas fracionárias e zero não fica negativo", () => {
  const result = advanceReserve(1, 25 / 96, 8);
  assert.equal(result.consumed, 25 / 12);
  assert.equal(result.after, 0);
});

test("desgaste e reparo preservam D ≤ I ≤ O", () => {
  const item = { durability: 5, integrity: 8, originalIntegrity: 10 };
  assert.deepEqual({ durability: applyWear(item, 3).durability, broken: applyWear(item, 3).broken }, { durability: 2, broken: false });
  assert.equal(repairItem({ ...item, durability: 2 }, 20).durability, 8);
  assert.throws(() => applyWear(item, -1), /negativo/u);
  assert.throws(() => repairItem(item, -1), /negativo/u);
  const restored = repairItem({ durability: 2, integrity: 8, originalIntegrity: 10 }, 2, { restoreIntegrity: true });
  assert.deepEqual({ durability: restored.durability, integrity: restored.integrity }, { durability: 4, integrity: 10 });
});

test("acontecimento aciona 1 e 20 efetivos sem escolha ou teto de turno", () => {
  const negative = selectEventTrigger({ natural: 1, actionId: "a", rollId: "r1" });
  const positive = selectEventTrigger({ natural: 20, actionId: "b", rollId: "r2" });
  assert.deepEqual([negative.triggered, negative.polarity], [true, "negative"]);
  assert.deepEqual([positive.triggered, positive.polarity], [true, "positive"]);
  assert.equal(selectEventTrigger({ natural: 1, actionId: "a", rollId: "r1", previousTriggerIds: [negative.identity] }).triggered, false);
  assert.equal(selectEventTrigger({ natural: 10, actionId: "c", contextual: true, contextualPolarity: "manual" }).triggered, true);
  assert.equal(selectEventTrigger({ natural: 20, effective: false, discardedNaturals: [20], actionId: "d" }).triggered, false);
  assert.deepEqual(["cotidiano", "fabricacao", "combate", "extraordinario"].map(eventDieForContext), ["1d6", "1d10", "1d12", "1d20"]);
});

test("tabela de acontecimentos valida intervalos e resolve sem consequência universal", () => {
  const table = { faces: 12, entries: [
    { id: "light", label: "Leve", from: 1, to: 5 },
    { id: "moderate", label: "Moderado", from: 6, to: 9 },
    { id: "grave", label: "Grave", from: 10, to: 11 },
    { id: "extreme", label: "Extremo", value: 12 }
  ] };
  assert.equal(validateEventTable(table).valid, true);
  assert.equal(resolveEventTable(table, 12).entry.id, "extreme");
  assert.equal(resolveEventTable({ ...table, entries: [...table.entries, { id: "overlap", label: "X", value: 12 }] }, 12).ok, false);
});
