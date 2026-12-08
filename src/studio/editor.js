function sortValue(value) {
  if (Array.isArray(value)) return value.map(sortValue);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, sortValue(value[key])]));
  }
  return value;
}

export function deterministicJson(value) {
  return JSON.stringify(sortValue(value), null, 2);
}

export function reorderStep(steps, index, direction) {
  const copy = structuredClone(steps ?? []);
  const target = Number(index) + Number(direction);
  if (!Number.isInteger(target) || target < 0 || target >= copy.length) return copy;
  [copy[index], copy[target]] = [copy[target], copy[index]];
  return copy;
}

export function updateAbilityFromFields(ability, fields) {
  const next = structuredClone(ability ?? {});
  next.id = String(fields.id ?? next.id ?? "").trim();
  next.name = String(fields.name ?? next.name ?? "").trim();
  next.description = String(fields.description ?? next.description ?? "");
  next.status = String(fields.status ?? next.status ?? "draft");
  next.activation = { ...(next.activation ?? {}), type: String(fields.trigger ?? next.activation?.type ?? "manual") };
  next.target = {
    ...(next.target ?? {}),
    kind: String(fields.target ?? next.target?.kind ?? "self"),
    range: String(fields.range ?? next.target?.range ?? "self")
  };
  next.duration = { unit: String(fields.durationUnit ?? next.duration?.unit ?? "instant"), value: Number(fields.durationValue ?? next.duration?.value ?? 0) };
  const resource = String(fields.costResource ?? next.costs?.[0]?.resource ?? "pen");
  const amount = Number(fields.costAmount ?? next.costs?.[0]?.amount ?? 0);
  next.costs = amount > 0 ? [{ ...(next.costs?.[0] ?? {}), resource, amount }] : [];
  return next;
}

export function addTreeNode(tree, { id, title, x = 0, y = 0 }) {
  const normalizedId = String(id ?? "").trim();
  if (!normalizedId) throw new TypeError("Novo nó exige id.");
  if ((tree.nodes ?? []).some((node) => node.id === normalizedId)) throw new RangeError("ID de nó duplicado.");
  return {
    ...structuredClone(tree),
    nodes: [...(tree.nodes ?? []), {
      id: normalizedId, title: String(title ?? normalizedId), x: Number(x), y: Number(y),
      cost: 1, wallet: tree.wallet ?? "psv", visibility: "public"
    }]
  };
}

export function moveTreeNode(tree, nodeId, x, y, gridSize = 1) {
  if (!(tree.nodes ?? []).some(({ id }) => id === nodeId)) throw new RangeError("Nó não encontrado.");
  const size = Number.isFinite(Number(gridSize)) && Number(gridSize) > 0 ? Number(gridSize) : 1;
  const snap = (value) => Math.round(Number(value) / size) * size;
  return {
    ...structuredClone(tree),
    nodes: tree.nodes.map((node) => node.id === nodeId ? { ...node, x: snap(x), y: snap(y) } : structuredClone(node))
  };
}

export function duplicateTreeNode(tree, nodeId, newId) {
  const existing = (tree.nodes ?? []).find(({ id }) => id === nodeId);
  if (!existing) throw new RangeError("Nó não encontrado.");
  const id = String(newId ?? "").trim();
  if (!id) throw new TypeError("Duplicação exige novo id.");
  if ((tree.nodes ?? []).some((node) => node.id === id)) throw new RangeError("ID de nó duplicado.");
  const duplicate = { ...structuredClone(existing), id, title: `${existing.title} (cópia)`, x: Number(existing.x ?? 0) + 30, y: Number(existing.y ?? 0) + 30 };
  return { ...structuredClone(tree), nodes: [...tree.nodes.map((node) => structuredClone(node)), duplicate] };
}

export function removeTreeNode(tree, nodeId) {
  if (!(tree.nodes ?? []).some(({ id }) => id === nodeId)) throw new RangeError("Nó não encontrado.");
  return {
    ...structuredClone(tree),
    nodes: tree.nodes.filter(({ id }) => id !== nodeId).map((node) => structuredClone(node)),
    edges: (tree.edges ?? []).filter(({ from, to }) => from !== nodeId && to !== nodeId).map((edge) => structuredClone(edge)),
    requirementGroups: (tree.requirementGroups ?? []).filter(({ target }) => target !== nodeId).map((group) => ({
      ...structuredClone(group), requirements: (group.requirements ?? []).filter((id) => id !== nodeId)
    }))
  };
}

export function updateTreeNode(tree, nodeId, fields) {
  const existing = (tree.nodes ?? []).find(({ id }) => id === nodeId);
  if (!existing) throw new RangeError("Nó não encontrado.");
  const requirements = String(fields.requirements ?? "").split(",").map((id) => id.trim()).filter(Boolean).map((node) => ({ node }));
  let prerequisite = existing.prerequisite;
  if (fields.operator === "NONE") prerequisite = null;
  if (fields.operator === "AND") prerequisite = { all: requirements };
  if (fields.operator === "OR") prerequisite = { any: requirements };
  if (fields.operator === "N_OF") prerequisite = { nOf: { count: Math.max(1, Number(fields.nOf ?? 1)), requirements } };
  const updated = {
    ...existing,
    title: String(fields.title ?? existing.title),
    cost: Math.max(0, Number(fields.cost ?? existing.cost ?? 0)),
    wallet: String(fields.wallet ?? existing.wallet ?? tree.wallet ?? "psv"),
    visibility: String(fields.visibility ?? existing.visibility ?? "public"),
    exclusivityGroup: String(fields.exclusivityGroup ?? "").trim() || undefined
  };
  if (prerequisite) updated.prerequisite = prerequisite;
  else delete updated.prerequisite;
  if (!updated.exclusivityGroup) delete updated.exclusivityGroup;
  return { ...structuredClone(tree), nodes: tree.nodes.map((node) => node.id === nodeId ? updated : structuredClone(node)) };
}

export function connectTreeNodes(tree, { from, to, role = "requirement", groupId = null }) {
  const ids = new Set((tree.nodes ?? []).map(({ id }) => id).filter(Boolean));
  if (!ids.has(from) || !ids.has(to)) throw new RangeError("Conexão exige dois nós existentes.");
  if (!["requirement", "alternative", "crossRef", "decorative"].includes(role)) throw new RangeError("Papel de conexão inválido.");
  const edge = { from, to, role };
  if (groupId) edge.groupId = groupId;
  return { ...structuredClone(tree), edges: [...(tree.edges ?? []), edge] };
}

export function setTreeBackground(tree, uri) {
  const value = String(uri ?? "").trim();
  if (value && (value.includes("..") || !/^(?:systems\/in-the-mind|worlds\/[A-Za-z0-9_.-]+)\/[A-Za-z0-9_./ -]+$/u.test(value))) {
    throw new RangeError("Fundo deve ser um asset local seguro do sistema ou do mundo.");
  }
  return { ...structuredClone(tree), background: value };
}

export function decorateTreeForCanvas(tree) {
  const byId = new Map((tree.nodes ?? []).map((node) => [node.id, node]));
  const edges = (tree.edges ?? []).map((edge) => ({
    ...edge,
    x1: Number(byId.get(edge.from)?.x ?? 0) + 70,
    y1: Number(byId.get(edge.from)?.y ?? 0) + 24,
    x2: Number(byId.get(edge.to)?.x ?? 0) + 70,
    y2: Number(byId.get(edge.to)?.y ?? 0) + 24
  }));
  return { ...structuredClone(tree), edges };
}
