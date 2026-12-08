import test from "node:test";
import assert from "node:assert/strict";

globalThis.FormApplication ??= class {};
globalThis.foundry ??= { appv1: { api: { FormApplication: globalThis.FormApplication } } };

const { hasDirectTrainingMutation } = await import("../src/foundry/authority.js");

test("guard identifica mutação direta de BT em objetos e caminhos expandidos", () => {
  assert.equal(hasDirectTrainingMutation({ system: { skills: { atletismo: { bt: 2 } } } }), true);
  assert.equal(hasDirectTrainingMutation({ "system.skills.atletismo.bt": 2 }), true);
  assert.equal(hasDirectTrainingMutation({ system: { skills: { atletismo: { notes: "ok" } } } }), false);
});
