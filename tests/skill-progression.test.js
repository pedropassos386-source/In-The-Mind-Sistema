import test from "node:test";
import assert from "node:assert/strict";

import { promoteSkill, previewSkillPromotion, reverseSkillPromotion } from "../src/domain/skill-progression.js";

const definition = { id: "atletismo", name: "Atletismo", attribute: "for", requirement: 14, category: "common" };
const technique = { id: "agarrar", name: "Agarrar", attribute: "for", requirement: 16, category: "technique" };

function state({ received = 10, spent = 0, version = 0, bt = 0 } = {}) {
  return {
    skills: { atletismo: { bt }, agarrar: { bt: 0 } },
    attributes: { for: { value: 16 } },
    progression: { version, wallets: { pt: { received, spent } }, ledger: [] }
  };
}

function transaction(id = "t1") {
  return { entryId: `e-${id}`, transactionId: id, createdBy: "gm", level: 1, realTimestamp: 1 };
}

test("preview mostra BT, custo incremental e saldos", () => {
  const current = state({ received: 4, bt: 1 });
  assert.deepEqual(
    previewSkillPromotion({ definition, skill: current.skills.atletismo, attributeValue: 16, progression: current.progression, targetBt: 2 }),
    { ok: true, reason: null, currentBt: 1, targetBt: 2, cost: 2, before: 4, after: 2, rankName: "Aprendiz", progressionVersion: 0 }
  );
});

test("promoção debita PT, registra metadados e rejeita duplicação", () => {
  const current = state({ received: 4 });
  const promoted = promoteSkill({ ...current, definition, targetBt: 1, expectedVersion: 0, transaction: transaction() });
  assert.equal(promoted.ok, true);
  assert.equal(promoted.skills.atletismo.bt, 1);
  assert.equal(promoted.progression.wallets.pt.spent, 1);
  assert.equal(promoted.progression.version, 1);
  assert.deepEqual(
    { delta: promoted.progression.ledger[0].delta, grantKey: promoted.progression.ledger[0].grantKey, sourceId: promoted.progression.ledger[0].sourceId },
    { delta: -1, grantKey: "skill:atletismo:bt:1", sourceId: "skill:atletismo" }
  );
  assert.equal(promoteSkill({ definition, skills: promoted.skills, attributes: current.attributes, progression: promoted.progression, targetBt: 2, expectedVersion: 1, transaction: transaction() }).reason, "duplicate");
});

test("promoção rejeita saldo insuficiente, técnica bloqueada e estado obsoleto", () => {
  const poor = state({ received: 0 });
  assert.equal(promoteSkill({ ...poor, definition, targetBt: 1, expectedVersion: 0, transaction: transaction("poor") }).reason, "insufficient-funds");
  const locked = state();
  locked.attributes.for.value = 15;
  assert.equal(promoteSkill({ ...locked, definition: technique, targetBt: 1, expectedVersion: 0, transaction: transaction("locked") }).reason, "technique-locked");
  assert.equal(promoteSkill({ ...state({ version: 2 }), definition, targetBt: 1, expectedVersion: 1, transaction: transaction("stale") }).reason, "stale-state");
});

test("duas tentativas concorrentes aceitam somente a versão atual", () => {
  const current = state({ received: 4 });
  const first = promoteSkill({ ...current, definition, targetBt: 1, expectedVersion: 0, transaction: transaction("first") });
  const second = promoteSkill({ definition, skills: first.skills, attributes: current.attributes, progression: first.progression, targetBt: 2, expectedVersion: 0, transaction: transaction("second") });
  assert.equal(first.ok, true);
  assert.equal(second.reason, "stale-state");
});

test("rebaixamento estorna o custo histórico realmente pago", () => {
  const current = state({ received: 10, bt: 1 });
  const promoted = promoteSkill({ ...current, definition, targetBt: 2, expectedVersion: 0, transaction: transaction("buy") });
  const reversed = reverseSkillPromotion({ definition, skills: promoted.skills, progression: promoted.progression, expectedVersion: 1, transaction: transaction("undo") });
  assert.equal(reversed.ok, true);
  assert.equal(reversed.refunded, 2);
  assert.equal(reversed.skills.atletismo.bt, 1);
  assert.equal(reversed.progression.wallets.pt.spent, 0);
  assert.equal(reversed.progression.ledger[1].reversalOf, "e-buy");
});
