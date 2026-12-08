import { readFile } from "node:fs/promises";
import { validateGraph, validateStudioDefinition } from "../src/domain/studio.js";

const readJson = async (path) => JSON.parse(await readFile(path, "utf8"));
const catalog = await readJson("data/rules/catalog.json");
const tree = await readJson("data/studio/survival-tree.json");
const ability = await readJson("data/studio/demo-ability.json");
const presets = await readJson("data/studio/presets.json");

if (!Array.isArray(catalog.rules) || catalog.rules.some((rule) => !rule.id || !rule.status || !rule.source)) {
  throw new Error("Catálogo de regras sem id/status/source.");
}
const graph = validateGraph(tree);
if (!graph.valid) throw new Error(`Árvore inválida: ${graph.errors.join(" ")}`);
const definition = validateStudioDefinition(ability);
if (!definition.valid) throw new Error(`Habilidade inválida: ${definition.errors.join(" ")}`);
const ids = presets.presets.map(({ id }) => id);
if (new Set(ids).size !== ids.length) throw new Error("IDs de presets duplicados.");

console.log(`Conteúdo válido: ${catalog.rules.length} regras, ${tree.nodes.length} nós, ${ids.length} presets.`);
