import test from "node:test";
import assert from "node:assert/strict";

import { ATTRIBUTES, SKILLS } from "../src/domain/catalog.js";

test("catálogo possui os oito atributos aprovados", () => {
  assert.deepEqual(ATTRIBUTES.map(({ id }) => id), ["for", "des", "con", "int", "sab", "car", "san", "hon"]);
});

test("catálogo possui exatamente 70 perícias na distribuição do livro", () => {
  const counts = Object.fromEntries(
    ATTRIBUTES.map(({ id }) => [id, SKILLS.filter(({ attribute }) => attribute === id).length])
  );
  assert.equal(SKILLS.length, 70);
  assert.deepEqual(counts, { for: 8, des: 10, con: 8, int: 11, sab: 10, car: 13, san: 10, hon: 0 });
});

test("ids de perícia são únicos", () => {
  assert.equal(new Set(SKILLS.map(({ id }) => id)).size, SKILLS.length);
});
