import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

import { validateGraph, validateStudioDefinition } from "../src/domain/studio.js";

const sandbox = JSON.parse(await readFile(new URL("../data/studio/sandbox.json", import.meta.url), "utf8"));

test("habilidade fictícia permanece desativada e usa apenas efeitos permitidos", () => {
  assert.equal(sandbox.ability.status, "sandbox");
  assert.equal(sandbox.ability.enabled, false);
  assert.deepEqual(validateStudioDefinition(sandbox.ability), { valid: true, errors: [] });
});

test("grafo sandbox valida duas dependências AND", () => {
  assert.equal(sandbox.graph.requirementGroups[0].operator, "AND");
  assert.equal(sandbox.graph.requirementGroups[0].requirements.length, 2);
  assert.deepEqual(validateGraph(sandbox.graph), { valid: true, errors: [] });
});

test("ciclo lógico é rejeitado sem proibir aresta puramente visual", () => {
  const cyclic = {
    nodes: [{ id: "a" }, { id: "b" }],
    edges: [
      { from: "a", to: "b", kind: "requirement" },
      { from: "b", to: "a", kind: "requirement" }
    ]
  };
  assert.equal(validateGraph(cyclic).valid, false);
  const visual = { ...cyclic, edges: cyclic.edges.map((edge) => ({ ...edge, kind: "visual" })) };
  assert.equal(validateGraph(visual).valid, true);
});

test("código arbitrário é recusado", () => {
  const unsafe = {
    id: "unsafe",
    version: 1,
    name: "Unsafe",
    status: "draft",
    enabled: false,
    effects: [{ type: "message", text: "eval(userInput)" }]
  };
  assert.equal(validateStudioDefinition(unsafe).valid, false);
});
