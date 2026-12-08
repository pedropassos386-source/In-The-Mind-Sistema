import test from "node:test";
import assert from "node:assert/strict";

import {
  addTreeNode, connectTreeNodes, decorateTreeForCanvas, deterministicJson, duplicateTreeNode,
  moveTreeNode, removeTreeNode, reorderStep, setTreeBackground, updateAbilityFromFields, updateTreeNode
} from "../src/studio/editor.js";

test("editor de habilidade atualiza campos visuais e ordena passos", () => {
  const ability = updateAbilityFromFields({ version: 1, steps: [{ preset: "note", text: "a" }, { preset: "note", text: "b" }] }, {
    id: "demo.a", name: "A", status: "playtest", trigger: "action", target: "self", range: "self",
    durationUnit: "turn", durationValue: 1, costResource: "pen", costAmount: 2
  });
  assert.equal(ability.costs[0].amount, 2);
  assert.deepEqual(reorderStep(ability.steps, 1, -1).map(({ text }) => text), ["b", "a"]);
});

test("editor configura custo, carteira, exclusividade e requisitos N-of", () => {
  const tree = { wallet: "psv", nodes: [{ id: "a", title: "A" }, { id: "b" }, { id: "c" }] };
  const updated = updateTreeNode(tree, "a", {
    title: "A2", cost: 3, wallet: "pcl", visibility: "public", exclusivityGroup: "path",
    operator: "N_OF", nOf: 1, requirements: "b, c"
  });
  assert.equal(updated.nodes[0].cost, 3);
  assert.deepEqual(updated.nodes[0].prerequisite, { nOf: { count: 1, requirements: [{ node: "b" }, { node: "c" }] } });
});

test("editor de árvore cria, move, conecta e serializa deterministicamente", () => {
  let tree = { id: "t", wallet: "psv", nodes: [{ id: "a", title: "A", x: 0, y: 0 }], edges: [] };
  tree = addTreeNode(tree, { id: "b", title: "B", x: 20.4, y: 30.6 });
  tree = moveTreeNode(tree, "b", 45.7, 88.2);
  tree = connectTreeNodes(tree, { from: "a", to: "b", role: "alternative" });
  assert.deepEqual(tree.nodes[1], { id: "b", title: "B", x: 46, y: 88, cost: 1, wallet: "psv", visibility: "public" });
  assert.equal(decorateTreeForCanvas(tree).edges[0].x2, 116);
  assert.equal(deterministicJson({ z: 1, a: { y: 2, b: 3 } }), '{\n  "a": {\n    "b": 3,\n    "y": 2\n  },\n  "z": 1\n}');
});

test("editor rejeita ids duplicados e referências inválidas", () => {
  const tree = { nodes: [{ id: "a" }], edges: [] };
  assert.throws(() => addTreeNode(tree, { id: "a" }), /duplicado/u);
  assert.throws(() => connectTreeNodes(tree, { from: "a", to: "missing" }), /existentes/u);
});

test("editor duplica, remove com limpeza de arestas e aplica snapping", () => {
  let tree = addTreeNode({ wallet: "psv", nodes: [], edges: [] }, { id: "a", title: "A", x: 3, y: 7 });
  tree = addTreeNode(tree, { id: "b", title: "B", x: 20, y: 20 });
  tree = connectTreeNodes(tree, { from: "a", to: "b", role: "requirement" });
  tree = duplicateTreeNode(tree, "a", "a-copy");
  assert.equal(tree.nodes.find(({ id }) => id === "a-copy").title, "A (cópia)");
  tree = moveTreeNode(tree, "a-copy", 47, 52, 20);
  assert.equal(tree.nodes.find(({ id }) => id === "a-copy").x, 40);
  tree = removeTreeNode(tree, "b");
  assert.equal(tree.edges.length, 0);
});

test("fundo aceita apenas asset local seguro e não altera o grafo", () => {
  const tree = { nodes: [{ id: "a" }], edges: [] };
  const updated = setTreeBackground(tree, "systems/in-the-mind/data/assets/tree.svg");
  assert.equal(updated.background, "systems/in-the-mind/data/assets/tree.svg");
  assert.deepEqual(updated.nodes, tree.nodes);
  assert.equal(setTreeBackground(tree, "worlds/itm-demo/art/tree bg.webp").background, "worlds/itm-demo/art/tree bg.webp");
  assert.throws(() => setTreeBackground(tree, "https://tracker.example/x.png"), /local seguro/u);
  assert.throws(() => setTreeBackground(tree, "systems/in-the-mind/../secret"), /local seguro/u);
});
