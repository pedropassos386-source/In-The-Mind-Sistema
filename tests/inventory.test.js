import test from "node:test";
import assert from "node:assert/strict";

import { executeInventoryCommand, planItemTransfer, validateInventoryItem } from "../src/domain/inventory.js";

function state() {
  return { version: 0, history: [], items: [{
    id: "sword", definitionId: "demo.sword@0.1.0", quantity: 2, weight: 1.5, equipped: false,
    material: "parametrizado", quality: "playtest",
    durability: { durability: 65, integrity: 180, originalIntegrity: 200 }
  }] };
}

test("inventário equipa, consome, desgasta e repara com histórico idempotente", () => {
  let result = executeInventoryCommand({ state: state(), command: { type: "item.equip", itemId: "sword" }, expectedVersion: 0, transactionId: "equip", createdBy: "gm", now: 1 });
  assert.equal(result.state.items[0].equipped, true);
  result = executeInventoryCommand({ state: result.state, command: { type: "item.wear", itemId: "sword", amount: 15 }, expectedVersion: 1, transactionId: "wear", createdBy: "gm", now: 2 });
  assert.equal(result.state.items[0].durability.durability, 50);
  const repaired = executeInventoryCommand({ state: result.state, command: { type: "item.repair", itemId: "sword", amount: 500 }, expectedVersion: 2, transactionId: "repair", createdBy: "gm", now: 3 });
  assert.equal(repaired.state.items[0].durability.durability, 180);
  assert.equal(executeInventoryCommand({ state: repaired.state, command: { type: "item.consume", itemId: "sword", amount: 1 }, expectedVersion: 2, transactionId: "stale" }).reason, "stale-state");
  assert.equal(executeInventoryCommand({ state: repaired.state, command: { type: "item.consume", itemId: "sword", amount: 1 }, expectedVersion: 3, transactionId: "repair" }).reason, "duplicate");
});

test("transferência produz plano compensável e não inventa taxas", () => {
  const target = { version: 0, history: [], items: [] };
  const plan = planItemTransfer({ source: state(), target, itemId: "sword", amount: 1, transactionId: "transfer" });
  assert.equal(plan.ok, true);
  assert.equal(plan.source.after.items[0].quantity, 1);
  assert.equal(plan.target.after.items[0].quantity, 1);
  assert.equal(plan.atomicity, "coordinated-non-atomic");
  assert.equal(validateInventoryItem({ quantity: -1, weight: -2 }).valid, false);
});
