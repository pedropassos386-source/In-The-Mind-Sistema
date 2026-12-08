import test from "node:test";
import assert from "node:assert/strict";

import {
  alphaWalletsAtLevel,
  appendLedgerEntry,
  reverseLedgerEntry,
  spendWallet,
  validateAlphaAttributes,
  walletBalance
} from "../src/domain/progression.js";

test("carteiras Alfa reproduzem snapshots obrigatórios", () => {
  assert.deepEqual(alphaWalletsAtLevel(1), { pt: 4, psv: 3, pcl: 3, prc: 2, pch: 0 });
  assert.deepEqual(alphaWalletsAtLevel(5), { pt: 12, psv: 8, pcl: 11, prc: 4, pch: 0 });
  assert.deepEqual(alphaWalletsAtLevel(10), { pt: 22, psv: 14, pcl: 21, prc: 7, pch: 0 });
  assert.deepEqual(alphaWalletsAtLevel(20), { pt: 42, psv: 26, pcl: 41, prc: 12, pch: 0 });
});

test("array Alfa padrão consome 27 pontos", () => {
  const validation = validateAlphaAttributes({ for: 15, des: 14, con: 13, int: 12, sab: 10, car: 8 });
  assert.deepEqual({ valid: validation.valid, spent: validation.spent, remaining: validation.remaining }, { valid: true, spent: 27, remaining: 0 });
  assert.equal(validateAlphaAttributes({ for: 15, des: 15, con: 15, int: 15, sab: 15, car: 15 }).valid, false);
});

test("ledger impede grant duplicado, saldo negativo e preserva custo antigo no estorno", () => {
  const grant = {
    entryId: "g1", transactionId: "t1", wallet: "psv", delta: 3,
    reason: "Nível 1", grantKey: "actor:psv:level:1"
  };
  const first = appendLedgerEntry([], grant);
  assert.equal(first.added, true);
  assert.equal(appendLedgerEntry(first.ledger, { ...grant, entryId: "g2" }).added, false);
  const spent = spendWallet(first.ledger, {
    entryId: "s1", transactionId: "t2", wallet: "psv", amount: 2,
    reason: "Compra", sourceId: "node-a"
  });
  assert.deepEqual({ ok: spent.ok, before: spent.before, after: spent.after }, { ok: true, before: 3, after: 1 });
  assert.equal(spendWallet(spent.ledger, { entryId: "s2", transactionId: "t3", wallet: "psv", amount: 2, reason: "Compra" }).ok, false);
  const reversed = reverseLedgerEntry(spent.ledger, { entryId: "s1", transactionId: "t4" });
  assert.equal(walletBalance(reversed.ledger, "psv"), 3);
  assert.equal(reverseLedgerEntry(reversed.ledger, { entryId: "s1", transactionId: "t5" }).added, false);
});
