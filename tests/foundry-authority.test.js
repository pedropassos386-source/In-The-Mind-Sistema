import test from "node:test";
import assert from "node:assert/strict";

globalThis.FormApplication ??= class {};
globalThis.foundry ??= { appv1: { api: { FormApplication: globalThis.FormApplication } } };

const { hasDirectTrainingMutation, hasProtectedActorMutation } = await import("../src/foundry/authority.js");

test("guard identifica mutação direta de BT em objetos e caminhos expandidos", () => {
  assert.equal(hasDirectTrainingMutation({ system: { skills: { atletismo: { bt: 2 } } } }), true);
  assert.equal(hasDirectTrainingMutation({ "system.skills.atletismo.bt": 2 }), true);
  assert.equal(hasDirectTrainingMutation({ system: { skills: { atletismo: { notes: "ok" } } } }), false);
});

test("guard cobre estado crítico além de BT", () => {
  for (const changes of [
    { "system.level": 4 },
    { system: { attributes: { con: { value: 18 } } } },
    { "system.resources.pen.value": 99 },
    { system: { progression: { ledger: [] } } },
    { "system.creationComplete": true }
  ]) assert.equal(hasProtectedActorMutation(changes), true);
  assert.equal(hasProtectedActorMutation({ "system.identity.origin": "Vale" }), false);
  assert.equal(hasProtectedActorMutation({ "system.notes": "texto" }), false);
});
