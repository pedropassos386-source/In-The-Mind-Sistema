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
    if (Object.values(effect).some((value) => typeof value === "string" && /\beval\s*\(/u.test(value))) {
      errors.push("Código arbitrário não é permitido.");
    }
  }
  return { valid: errors.length === 0, errors };
}

export function validateGraph(graph) {
  const errors = [];
  const nodeIds = new Set((graph?.nodes ?? []).map(({ id }) => id));
  const adjacency = new Map([...nodeIds].map((id) => [id, []]));

  for (const edge of graph?.edges ?? []) {
    if (!nodeIds.has(edge.from) || !nodeIds.has(edge.to)) {
      errors.push(`Aresta com referência ausente: ${edge.from} -> ${edge.to}`);
      continue;
    }
    if (edge.kind === "requirement") adjacency.get(edge.from).push(edge.to);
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
    if (!["AND", "OR"].includes(group.operator)) errors.push(`Operador inválido: ${group.operator}`);
    if (!nodeIds.has(group.target)) errors.push(`Alvo de requisito ausente: ${group.target}`);
    for (const requirement of group.requirements ?? []) {
      if (!nodeIds.has(requirement)) errors.push(`Requisito ausente: ${requirement}`);
    }
  }
  return { valid: errors.length === 0, errors };
}
