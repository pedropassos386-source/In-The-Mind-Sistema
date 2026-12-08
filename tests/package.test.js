import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const readJson = async (path) => JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));

test("manifesto declara sistema nativo e compatibilidade conservadora", async () => {
  const manifest = await readJson("../system.json");
  assert.equal(manifest.id, "in-the-mind");
  assert.equal(manifest.type, undefined, "manifesto segue o formato oficial de sistemas V14");
  assert.deepEqual(manifest.compatibility, { minimum: "14.368", verified: "14" });
  assert.deepEqual(manifest.grid, { type: 1, distance: 1.5, units: "m", diagonals: 0 });
  assert.deepEqual(Object.keys(manifest.documentTypes.Actor), ["character"]);
  assert.equal(manifest.relationships, undefined);
  assert.equal(manifest.version, "0.4.0");
  assert.equal(
    manifest.manifest,
    "https://raw.githubusercontent.com/pedropassos386-source/In-The-Mind-Sistema/main/system.json"
  );
  assert.equal(
    manifest.download,
    "https://raw.githubusercontent.com/pedropassos386-source/In-The-Mind-Sistema/v0.4.0/release/in-the-mind-v0.4.0.zip"
  );
});

test("modelos não contêm classes ou raças definitivas", async () => {
  const template = await readJson("../template.json");
  assert.deepEqual(template.Actor.types, ["character"]);
  assert.equal(template.Item.types.includes("class"), false);
  assert.equal(template.Item.types.includes("race"), false);
});

test("ficha expõe as cinco áreas aprovadas", async () => {
  const source = await readFile(new URL("../templates/actor/character-sheet.hbs", import.meta.url), "utf8");
  for (const tab of ["skills", "survival", "class", "ancestry", "hero-path"]) {
    assert.match(source, new RegExp(`data-tab="${tab}"`, "u"));
  }
});

test("regras provisórias do catálogo permanecem desativadas", async () => {
  const catalog = await readJson("../data/rules/catalog.json");
  for (const rule of catalog.rules.filter(({ status }) => status !== "approved")) {
    assert.equal(rule.enabled, false, `${rule.id} deveria estar desativada`);
  }
});
