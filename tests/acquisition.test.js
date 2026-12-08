import test from "node:test";
import assert from "node:assert/strict";

import { acquireNode } from "../src/domain/acquisition.js";

const progression = {
  wallets: { psv: { received: 3, spent: 0 } }, ledger: [], acquiredNodes: ["root"]
};
const nodes = [{ id: "root" }, { id: "camp", title: "Acampamento", wallet: "psv", cost: 2, prerequisite: { node: "root" } }];

test("compra de nó revalida requisito, debita uma vez e registra proveniência", () => {
  const result = acquireNode({
    node: nodes[1], nodes, progression, level: 1,
    transaction: { entryId: "e1", transactionId: "t1", createdBy: "u1" }
  });
  assert.equal(result.ok, true);
  assert.equal(result.progression.wallets.psv.spent, 2);
  assert.deepEqual(result.progression.acquiredNodes, ["root", "camp"]);
  assert.deepEqual({ delta: result.progression.ledger[0].delta, sourceId: result.progression.ledger[0].sourceId }, { delta: -2, sourceId: "camp" });
  assert.equal(acquireNode({ node: nodes[1], nodes, progression: result.progression, level: 1, transaction: { entryId: "e2", transactionId: "t2" } }).ok, false);
});

test("compra falha sem requisito ou saldo e não altera progressão", () => {
  assert.equal(acquireNode({ node: nodes[1], nodes, progression: { ...progression, acquiredNodes: [] }, level: 1, transaction: { entryId: "e", transactionId: "t" } }).reason, "requirements");
  assert.equal(acquireNode({ node: { ...nodes[1], cost: 4 }, nodes, progression, level: 1, transaction: { entryId: "e", transactionId: "t" } }).reason, "insufficient-funds");
});

test("compra de nó rejeita estado obsoleto e transação duplicada", () => {
  const bought = acquireNode({ node: nodes[1], nodes, progression: { ...progression, version: 0 }, level: 1, expectedVersion: 0, transaction: { entryId: "e1", transactionId: "t1" } });
  assert.equal(acquireNode({ node: nodes[1], nodes, progression: bought.progression, level: 1, expectedVersion: 0, transaction: { entryId: "e2", transactionId: "t2" } }).reason, "stale-state");
  assert.equal(acquireNode({ node: nodes[1], nodes, progression: bought.progression, level: 1, expectedVersion: 1, transaction: { entryId: "e3", transactionId: "t1" } }).reason, "duplicate");
});
