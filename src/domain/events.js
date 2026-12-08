function triggerIdentity({ actionId, rollId = "roll", trigger = "natural" }) {
  if (!actionId) throw new TypeError("Acontecimento exige actionId.");
  return `${actionId}:${rollId}:${trigger}`;
}

export function selectEventTrigger({
  natural,
  effective = true,
  discardedNaturals = [],
  contextual = false,
  contextualPolarity = null,
  actionId,
  rollId,
  previousTriggerIds = [],
  previousActionIds = []
}) {
  const value = Number(natural);
  if (!Number.isInteger(value) || value < 1 || value > 20) throw new RangeError("Natural deve estar entre 1 e 20.");
  const automaticPolarity = effective && value === 1 ? "negative" : effective && value === 20 ? "positive" : null;
  const polarity = automaticPolarity ?? (contextual ? contextualPolarity : null);
  if (contextual && !["negative", "positive", "manual"].includes(contextualPolarity)) {
    throw new RangeError("Gatilho contextual exige polaridade válida.");
  }
  const trigger = automaticPolarity ? `natural-${value}` : contextual ? "contextual" : "none";
  const identity = triggerIdentity({ actionId, rollId, trigger });
  const duplicate = previousTriggerIds.includes(identity) || previousActionIds.includes(actionId);
  const triggered = Boolean(polarity) && !duplicate;
  return {
    triggered,
    polarity,
    identity,
    natural: value,
    effective,
    discardedNaturals: [...discardedNaturals],
    discardedPolicy: "pending-explicit-decision",
    reason: duplicate ? "duplicate-trigger" : automaticPolarity ? `natural-${value}` : contextual ? "contextual" : "no-trigger"
  };
}

export function eventDieForContext(context) {
  const dice = {
    cotidiano: 6,
    fabricacao: 10,
    profissao: 10,
    culinaria: 10,
    combate: 12,
    magia: 12,
    exploracaoPerigosa: 12,
    extraordinario: 20,
    sobrenatural: 20,
    narrativo: 20,
    minor: 6,
    standard: 10,
    severe: 12,
    extended: 20
  };
  if (!dice[context]) throw new RangeError(`Contexto de acontecimento desconhecido: ${context}`);
  return `1d${dice[context]}`;
}

export function validateEventTable(table) {
  const errors = [];
  const faces = Number(table?.faces);
  if (![6, 10, 12, 20].includes(faces)) errors.push("Tabela exige D6, D10, D12 ou D20.");
  if (!Array.isArray(table?.entries) || table.entries.length === 0) errors.push("Tabela exige entradas.");
  const covered = new Set();
  for (const entry of table?.entries ?? []) {
    const from = Number(entry.from ?? entry.value);
    const to = Number(entry.to ?? entry.value);
    if (!Number.isInteger(from) || !Number.isInteger(to) || from < 1 || to > faces || from > to) {
      errors.push(`Intervalo inválido: ${entry.id ?? "sem-id"}.`);
      continue;
    }
    for (let value = from; value <= to; value += 1) {
      if (covered.has(value)) errors.push(`Intervalo sobreposto no resultado ${value}.`);
      covered.add(value);
    }
    if (!entry.id || !entry.label) errors.push("Entrada exige id e rótulo.");
    if (entry.weight !== undefined && (!Number.isFinite(Number(entry.weight)) || Number(entry.weight) <= 0)) errors.push("Peso deve ser positivo e finito.");
  }
  return { valid: errors.length === 0, errors };
}

export function resolveEventTable(table, roll) {
  const validation = validateEventTable(table);
  if (!validation.valid) return { ok: false, reason: "invalid-table", errors: validation.errors };
  const value = Number(roll);
  if (!Number.isInteger(value) || value < 1 || value > Number(table.faces)) return { ok: false, reason: "invalid-roll" };
  const entry = table.entries.find((candidate) => value >= Number(candidate.from ?? candidate.value) && value <= Number(candidate.to ?? candidate.value));
  return entry ? { ok: true, roll: value, entry: structuredClone(entry) } : { ok: false, reason: "unmapped-roll", roll: value };
}
