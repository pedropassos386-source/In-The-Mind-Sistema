const ALLOWED_EFFECT_TYPES = new Set([
  "resource",
  "test",
  "damage",
  "healing",
  "condition",
  "advantage",
  "disadvantage",
  "attribute",
  "wear",
  "time",
  "message"
]);

export const PRESET_IDS = Object.freeze([
  "resource.add", "resource.restore", "resource.consume",
  "condition.add", "condition.remove", "message.notify", "note",
  "manual", "gm.requestDecision"
]);

function containsExecutableCode(value) {
  if (typeof value === "string") return /\b(?:eval|Function|import|globalThis|window|document)\s*(?:\(|\.)/u.test(value);
  if (Array.isArray(value)) return value.some(containsExecutableCode);
  if (value && typeof value === "object") return Object.values(value).some(containsExecutableCode);
  return false;
}

export function validateStudioDefinition(definition) {
  const errors = [];
  if (!definition?.id) errors.push("A definição exige id imutável.");
  if (!Number.isInteger(definition?.version) || definition.version < 1) {
    errors.push("A definição exige versão inteira positiva.");
  }
  if (!definition?.name) errors.push("A definição exige nome.");
  if (definition?.enabled !== false && definition?.status === "sandbox") {
    errors.push("Conteúdo sandbox deve permanecer desativado.");
  }
  for (const effect of definition?.effects ?? []) {
    if (!ALLOWED_EFFECT_TYPES.has(effect.type)) errors.push(`Efeito não permitido: ${effect.type}`);
  }
  for (const step of definition?.steps ?? []) {
    if (!PRESET_IDS.includes(step.preset)) errors.push(`Preset não permitido neste lote: ${step.preset}`);
  }
  if (containsExecutableCode(definition)) errors.push("Código arbitrário não é permitido.");
  return { valid: errors.length === 0, errors };
}

export function validateGraph(graph) {
  const errors = [];
  const logicalNodes = (graph?.nodes ?? []).filter(({ placeholder }) => !placeholder);
  const nodeIds = new Set(logicalNodes.map(({ id }) => id));
  const adjacency = new Map([...nodeIds].map((id) => [id, []]));

  for (const edge of graph?.edges ?? []) {
    const role = edge.kind ?? edge.role;
    const externalFrom = role === "crossRef" && typeof edge.from === "string" && edge.from.includes(":");
    const externalTo = role === "crossRef" && typeof edge.to === "string" && edge.to.includes(":");
    if ((!nodeIds.has(edge.from) && !externalFrom) || (!nodeIds.has(edge.to) && !externalTo)) {
      errors.push(`Aresta com referência ausente: ${edge.from} -> ${edge.to}`);
      continue;
    }
    if (["requirement", "alternative"].includes(role)) adjacency.get(edge.from).push(edge.to);
  }

  const visiting = new Set();
  const visited = new Set();
  function visit(id) {
    if (visiting.has(id)) return true;
    if (visited.has(id)) return false;
    visiting.add(id);
    for (const target of adjacency.get(id) ?? []) if (visit(target)) return true;
    visiting.delete(id);
    visited.add(id);
    return false;
  }
  if ([...nodeIds].some(visit)) errors.push("Ciclo lógico detectado.");

  for (const group of graph?.requirementGroups ?? []) {
    if (!["AND", "OR", "N_OF"].includes(group.operator)) errors.push(`Operador inválido: ${group.operator}`);
    if (group.operator === "N_OF" && (!Number.isInteger(group.count) || group.count < 1)) {
      errors.push("Grupo N_OF exige count inteiro positivo.");
    }
    if (!nodeIds.has(group.target)) errors.push(`Alvo de requisito ausente: ${group.target}`);
    for (const requirement of group.requirements ?? []) {
      if (!nodeIds.has(requirement)) errors.push(`Requisito ausente: ${requirement}`);
    }
  }
  const ids = logicalNodes.map(({ id }) => id);
  if (ids.some((id) => !id)) errors.push("Todo nó exige id estável.");
  if (new Set(ids).size !== ids.length) errors.push("IDs de nós devem ser únicos.");
  const placeholderIds = (graph?.nodes ?? []).filter(({ placeholder }) => placeholder).map(({ placeholderId }) => placeholderId);
  if (placeholderIds.some((id) => !id) || new Set(placeholderIds).size !== placeholderIds.length) {
    errors.push("Placeholders exigem placeholderId único.");
  }
  return { valid: errors.length === 0, errors };
}
