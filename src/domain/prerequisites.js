function result(ok, explanation, missing = []) {
  return { ok, explanation, missing };
}

export function evaluatePrerequisite(node, context = {}) {
  if (!node) return result(true, "Sem requisito.");
  if (node.all) {
    const children = node.all.map((child) => evaluatePrerequisite(child, context));
    return result(children.every(({ ok }) => ok), "Todos os requisitos", children.flatMap(({ missing }) => missing));
  }
  if (node.any) {
    const children = node.any.map((child) => evaluatePrerequisite(child, context));
    return result(children.some(({ ok }) => ok), "Ao menos um requisito", children.every(({ ok }) => !ok) ? children.flatMap(({ missing }) => missing) : []);
  }
  if (node.nOf) {
    const required = Number(node.nOf.count);
    const children = (node.nOf.requirements ?? []).map((child) => evaluatePrerequisite(child, context));
    const successes = children.filter(({ ok }) => ok).length;
    return result(successes >= required, `${required} de ${children.length} requisitos`, successes >= required ? [] : children.flatMap(({ missing }) => missing));
  }
  if (node.node) {
    const ok = (context.acquiredNodes ?? []).includes(node.node);
    return result(ok, `Nó ${node.node}`, ok ? [] : [`node:${node.node}`]);
  }
  if (node.level !== undefined) {
    const ok = Number(context.level ?? 0) >= Number(node.level);
    return result(ok, `Nível ${node.level}`, ok ? [] : [`level:${node.level}`]);
  }
  if (node.attribute) {
    const actual = Number(context.attributes?.[node.attribute.id] ?? 0);
    const ok = actual >= Number(node.attribute.minimum);
    return result(ok, `${node.attribute.id.toUpperCase()} ${node.attribute.minimum}`, ok ? [] : [`attribute:${node.attribute.id}:${node.attribute.minimum}`]);
  }
  if (node.gmApproval) {
    const ok = Boolean(context.gmApproved);
    return result(ok, "Aprovação do Mestre", ok ? [] : ["gm-approval"]);
  }
  if (node.narrative) {
    const ok = (context.narrativeFlags ?? []).includes(node.narrative);
    return result(ok, `Marco narrativo: ${node.narrative}`, ok ? [] : [`narrative:${node.narrative}`]);
  }
  return result(false, "Tipo de requisito desconhecido.", ["unknown-requirement"]);
}

export function canAcquireNode(node, context = {}) {
  if (!node) return result(false, "Nó ausente.", ["missing-node"]);
  if ((context.acquiredNodes ?? []).includes(node.id) && (node.maxPurchases ?? 1) <= 1) {
    return result(false, "Nó já adquirido.", [`acquired:${node.id}`]);
  }
  if (node.exclusivityGroup) {
    const conflict = (context.nodes ?? []).find((candidate) =>
      candidate.id !== node.id && candidate.exclusivityGroup === node.exclusivityGroup &&
      (context.acquiredNodes ?? []).includes(candidate.id));
    if (conflict) return result(false, `Escolha exclusiva com ${conflict.title ?? conflict.id}.`, [`exclusive:${conflict.id}`]);
  }
  return evaluatePrerequisite(node.prerequisite, context);
}
