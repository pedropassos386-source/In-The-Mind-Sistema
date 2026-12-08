import test from "node:test";
import assert from "node:assert/strict";

import { commitActionPlan, executeActionPipeline, validateActionDefinition } from "../src/engine/action.js";

const definition = {
  type: "attack",
  source: { ruleId: "ITM-COMBAT-PARAM", status: "playtest" },
  test: { formula: "1d20 + 3" },
  defense: { value: 14, source: "parâmetro do conteúdo" },
  damage: { formula: "1d8 + 1", type: "physical-parametrized" },
  costs: [{ resource: "pen", amount: 2 }]
};

function actors() {
  return {
    attacker: { id: "a", resources: { pen: { value: 8, max: 10 }, pv: { value: 10, max: 10 } } },
    target: { id: "b", resources: { pen: { value: 5, max: 5 }, pv: { value: 12, max: 12 } } }
  };
}

test("ataque parametrizado percorre pipeline, crítico 20 e aplicação confirmada", () => {
  const { attacker, target } = actors();
  const rolls = [{ total: 23, natural: 20, rollId: "attack" }, { total: 6, natural: 5, rollId: "damage" }];
  const result = executeActionPipeline({ definition, attacker, target, actionId: "action-1", confirmGM: true, roller: () => rolls.shift() });
  assert.equal(result.ok, true);
  assert.equal(result.hit, true);
  assert.equal(result.damage, 6);
  assert.equal(result.event.polarity, "positive");
  assert.equal(result.plan.attacker.after.resources.pen.value, 6);
  assert.equal(result.plan.target.after.resources.pv.value, 6);
  assert.deepEqual(result.stages.map(({ stage }) => stage), ["declare", "validate", "pay-confirm", "roll", "resolve", "apply", "register"]);
});

test("ataque exige confirmação e não inventa defesa ou fórmula", () => {
  const { attacker, target } = actors();
  assert.equal(executeActionPipeline({ definition, attacker, target, actionId: "preview", roller: () => ({}) }).reason, "gm-confirmation-required");
  assert.equal(validateActionDefinition({ ...definition, defense: {} }).valid, false);
  const miss = executeActionPipeline({ definition, attacker, target, actionId: "action-2", confirmGM: true, roller: () => ({ total: 4, natural: 1, rollId: "attack" }) });
  assert.equal(miss.hit, false);
  assert.equal(miss.event.polarity, "negative");
  assert.equal(miss.plan.target.after.resources.pv.value, 12);
});

test("coordenação multi-Actor compensa custo quando escrita do alvo falha", async () => {
  const { attacker, target } = actors();
  const rolls = [{ total: 18, natural: 15 }, { total: 4, natural: 4 }];
  const result = executeActionPipeline({ definition, attacker, target, actionId: "action-3", confirmGM: true, roller: () => rolls.shift() });
  const writes = [];
  const commit = await commitActionPlan(result.plan, {
    updateAttacker: async (state) => { writes.push(["attacker", state.resources.pen.value]); },
    updateTarget: async () => { throw new Error("target-write-failed"); }
  });
  assert.equal(commit.ok, false);
  assert.deepEqual(commit.compensated, ["attacker"]);
  assert.deepEqual(writes, [["attacker", 6], ["attacker", 8]]);
});
