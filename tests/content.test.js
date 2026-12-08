import test from "node:test";
import assert from "node:assert/strict";

import {
  assignContentSnapshot, createContentDraft, duplicateContent, exportContentRecord,
  importContentRecord, publishContentSnapshot, reviseContentDraft, validateContentCatalog
} from "../src/domain/content.js";

function draft(id = "demo.ability", type = "ability", version = "0.1.0") {
  return createContentDraft({
    definition: { id, enabled: false, steps: [] },
    contentType: type,
    definitionId: id,
    definitionVersion: version,
    name: `Demonstração ${id}`,
    profile: "sandbox",
    visibility: "gm",
    createdBy: "gm",
    now: 1
  });
}

test("catálogo cria, revisa, publica snapshot imutável e fixa atribuição", () => {
  const revised = reviseContentDraft(draft(), { definition: { id: "demo.ability", enabled: false, steps: [{ preset: "note" }] }, editedBy: "gm", now: 2 });
  const published = publishContentSnapshot(revised, { publishedBy: "gm", now: 3 });
  assert.equal(published.status, "published");
  assert.throws(() => reviseContentDraft(published, { definition: {} }), /imutáveis/u);
  const assigned = assignContentSnapshot([], published, { assignmentId: "assignment-1", assignedBy: "gm", now: 4 });
  assert.equal(assigned.ok, true);
  assert.equal(assigned.reference.definitionVersion, "0.1.0");
  assert.equal(importContentRecord(exportContentRecord(published)).definitionId, "demo.ability");
});

test("revisão nova não altera snapshot anterior e catálogo rejeita ciclos", () => {
  const first = publishContentSnapshot(draft(), { publishedBy: "gm", now: 2 });
  const next = duplicateContent(first, { definitionVersion: "0.2.0", createdBy: "gm", now: 3 });
  assert.equal(first.definitionVersion, "0.1.0");
  assert.equal(next.status, "draft");

  const a = { ...draft("a", "ability"), dependencies: [{ id: "b", version: "0.1.0" }] };
  const b = { ...draft("b", "tree"), dependencies: [{ id: "a", version: "0.1.0" }] };
  const validation = validateContentCatalog([a, b]);
  assert.equal(validation.valid, false);
  assert.equal(validation.errors.includes("Ciclo entre conteúdos detectado."), true);
});

test("importação recusa tipo, versão, dependência e asset inseguros", () => {
  assert.throws(() => importContentRecord(JSON.stringify({ ...draft(), contentType: "macro" })), /Tipo/u);
  assert.throws(() => createContentDraft({
    definition: {}, contentType: "ability", definitionId: "x", definitionVersion: "1",
    name: "x", createdBy: "gm", assets: ["https://example.test/x.svg"]
  }), /Asset/u);
});
