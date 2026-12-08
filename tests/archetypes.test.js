import test from "node:test";
import assert from "node:assert/strict";

import { updateArchetypeFromFields, validateClassDefinition, validateRaceDefinition } from "../src/domain/archetypes.js";

test("editores criam classe e raça demonstrativas sem homologá-las", () => {
  const classDefinition = updateArchetypeFromFields({ id: "demo.class", name: "Demo", enabled: false }, {
    name: "Classe demonstrativa", requirements: "req.a", resources: "recurso-parametrizado",
    proficiencies: "prof.demo", subclasses: "sub.demo", treeRefs: "tree.demo@0.1.0", abilityRefs: "ability.demo@0.1.0"
  }, "class");
  assert.equal(validateClassDefinition(classDefinition).valid, true);
  assert.equal(classDefinition.status, "playtest");
  assert.equal(classDefinition.enabled, false);

  const raceDefinition = updateArchetypeFromFields({ id: "demo.race", name: "Demo", enabled: false }, {
    name: "Raça demonstrativa", lineages: "lineage.demo", modifiers: "manual",
    proficiencies: "prof.demo", resistances: "manual", abilityRefs: "ability.demo@0.1.0",
    limitations: "não homologada", treeRefs: "tree.demo@0.1.0"
  }, "race");
  assert.equal(validateRaceDefinition(raceDefinition).valid, true);
  assert.equal(validateRaceDefinition({ ...raceDefinition, status: "official" }).valid, false);
});
