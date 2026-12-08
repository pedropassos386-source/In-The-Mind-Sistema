import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

import { sanitizeDefinition, sanitizeTree } from "../src/domain/secrets.js";

test("fixture estática não contém definição confidencial", async () => {
  const source = await readFile(new URL("../data/studio/survival-tree.json", import.meta.url), "utf8");
  assert.doesNotMatch(source, /arcane-recipe|Receita arcana|gmApproval/u);
  const tree = JSON.parse(source);
  const unknown = tree.nodes.find(({ placeholder }) => placeholder);
  assert.deepEqual(Object.keys(unknown).sort(), ["placeholder", "placeholderId", "title", "visibility", "x", "y"].sort());
});

test("payload de jogador não revela campos nem identificador secreto", () => {
  const secret = {
    id: "secret.real-id", title: "Nome confidencial", description: "efeito secreto",
    visibility: "secret", effects: [{ type: "damage" }], prerequisite: { node: "hidden" }, x: 10, y: 20
  };
  assert.equal(sanitizeDefinition(secret, { isGM: false }), null);
  const payload = sanitizeTree({ nodes: [secret], edges: [{ from: "public", to: secret.id }], requirementGroups: [{ target: secret.id, requirements: ["public"] }] });
  const serialized = JSON.stringify(payload);
  for (const confidential of [secret.id, secret.title, secret.description, "damage", "hidden"]) {
    assert.equal(serialized.includes(confidential), false, `vazou: ${confidential}`);
  }
  assert.equal(payload.nodes[0].title, "Desconhecido");
});

test("GM e jogador autorizado recebem a definição integral", () => {
  const secret = { id: "s1", title: "Segredo", visibility: "secret" };
  assert.equal(sanitizeDefinition(secret, { isGM: true }).id, "s1");
  assert.equal(sanitizeDefinition(secret, { authorizedIds: ["s1"] }).title, "Segredo");
});
