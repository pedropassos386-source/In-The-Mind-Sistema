function placeholder(node, index) {
  return {
    placeholderId: `unknown-slot-${index + 1}`,
    title: "Desconhecido",
    x: Number(node.x ?? 0),
    y: Number(node.y ?? 0),
    visibility: "unknown",
    placeholder: true
  };
}

export function sanitizeDefinition(definition, { isGM = false, authorizedIds = [] } = {}) {
  if (!definition) return null;
  if (definition.visibility !== "secret" || isGM || authorizedIds.includes(definition.id)) {
    return structuredClone(definition);
  }
  return null;
}

export function sanitizeTree(tree, { isGM = false, authorizedIds = [] } = {}) {
  const secretIds = new Set((tree?.nodes ?? [])
    .filter((node) => node.visibility === "secret" && !isGM && !authorizedIds.includes(node.id))
    .map(({ id }) => id));
  let placeholderIndex = 0;
  const nodes = (tree?.nodes ?? []).map((node) => {
    if (!secretIds.has(node.id)) return structuredClone(node);
    return placeholder(node, placeholderIndex++);
  });
  const edges = (tree?.edges ?? []).filter((edge) => !secretIds.has(edge.from) && !secretIds.has(edge.to)).map((edge) => structuredClone(edge));
  const requirementGroups = (tree?.requirementGroups ?? [])
    .filter((group) => !secretIds.has(group.target) && !(group.requirements ?? []).some((id) => secretIds.has(id)))
    .map((group) => structuredClone(group));
  return { ...structuredClone(tree), nodes, edges, requirementGroups };
}
