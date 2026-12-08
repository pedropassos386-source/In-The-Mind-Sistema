import test from "node:test";
import assert from "node:assert/strict";

import { evaluateFormula, validateFormula } from "../src/engine/formula.js";
import { executeAbility } from "../src/engine/ability.js";
import { canAcquireNode, evaluatePrerequisite } from "../src/domain/prerequisites.js";

test("fórmulas permitem matemática e referências autorizadas sem código arbitrário", () => {
  assert.equal(evaluateFormula("floor((actor.con + 3) / 2)", { "actor.con": 14 }), 8);
  assert.equal(evaluateFormula("max(1, actor.pa + 2)", { "actor.pa": -3 }), 1);
  assert.equal(validateFormula("globalThis.process.exit()", {}).valid, false);
  assert.equal(validateFormula("unknown + 1", {}).valid, false);
});

test("pré-requisitos suportam AND, OR, n-of, cruzamento e aprovação GM", () => {
  const context = { acquiredNodes: ["tree-a:n1", "tree-b:n2"], level: 5, gmApproved: false };
  assert.equal(evaluatePrerequisite({ all: [{ node: "tree-a:n1" }, { level: 3 }] }, context).ok, true);
  assert.equal(evaluatePrerequisite({ any: [{ node: "missing" }, { node: "tree-b:n2" }] }, context).ok, true);
  assert.equal(evaluatePrerequisite({ nOf: { count: 2, requirements: [{ node: "tree-a:n1" }, { level: 6 }, { node: "tree-b:n2" }] } }, context).ok, true);
  assert.equal(evaluatePrerequisite({ gmApproval: true }, context).ok, false);
});

test("exclusividade bloqueia segunda escolha", () => {
  const nodes = [
    { id: "a", title: "A", exclusivityGroup: "path" },
    { id: "b", title: "B", exclusivityGroup: "path" }
  ];
  assert.equal(canAcquireNode(nodes[1], { nodes, acquiredNodes: ["a"] }).ok, false);
});

test("engine aplica custo PEN uma vez e mantém preview sem mutar origem", () => {
  const snapshot = { resources: { pen: { value: 2, max: 20 }, pv: { value: 5, max: 10 } }, conditions: [] };
  const ability = {
    costs: [{ resource: "pen", amount: 4, allowDebt: true }],
    steps: [
      { preset: "resource.restore", resource: "pv", amount: 3 },
      { preset: "condition.add", conditionId: "demo.focus", duration: { unit: "turn", value: 1 } }
    ]
  };
  const result = executeAbility(ability, snapshot, { preview: true });
  assert.equal(result.ok, true);
  assert.equal(result.after.resources.pen.value, -7);
  assert.equal(result.after.resources.pv.value, 8);
  assert.equal(snapshot.resources.pen.value, 2);
  assert.equal(snapshot.conditions.length, 0);
});

test("engine reverte toda a transação quando um passo falha", () => {
  const snapshot = { resources: { pen: { value: 8, max: 10 } }, conditions: [] };
  const result = executeAbility({
    costs: [{ resource: "pen", amount: 2 }],
    steps: [{ preset: "resource.restore", resource: "missing", amount: 1 }]
  }, snapshot);
  assert.equal(result.ok, false);
  assert.equal(result.rolledBack, true);
  assert.deepEqual(result.after, snapshot);
});

test("engine rejeita custos negativos e não os converte em ação gratuita", () => {
  const result = executeAbility({ costs: [{ resource: "pen", amount: -2 }], steps: [] }, {
    resources: { pen: { value: 5, max: 10 } }
  });
  assert.equal(result.ok, false);
  assert.match(result.error, /negativo/u);
  assert.equal(result.after.resources.pen.value, 5);
});
