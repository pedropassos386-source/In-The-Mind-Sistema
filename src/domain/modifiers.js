function normalizeSource(source) {
  if (!source || !source.causeId) throw new TypeError("Modificador auxiliar exige causeId.");
  const value = Number(source.value);
  if (!Number.isFinite(value)) throw new TypeError("Modificador auxiliar deve ser numérico.");
  return { ...source, value };
}

export function resolveAdvantage({ advantages = 0, disadvantages = 0 } = {}) {
  if (advantages > 0 && disadvantages > 0) return "normal";
  if (advantages > 0) return "advantage";
  if (disadvantages > 0) return "disadvantage";
  return "normal";
}

export function aggregateAuxiliaryModifiers(sources = []) {
  const byCause = new Map();
  for (const rawSource of sources) {
    const source = normalizeSource(rawSource);
    const previous = byCause.get(source.causeId);
    if (!previous || Math.abs(source.value) > Math.abs(previous.value)) {
      byCause.set(source.causeId, source);
    }
  }

  const uniqueSources = [...byCause.values()];
  const positiveRaw = uniqueSources.reduce((sum, source) => sum + Math.max(0, source.value), 0);
  const negativeRaw = uniqueSources.reduce((sum, source) => sum + Math.min(0, source.value), 0);
  const positive = Math.min(3, positiveRaw);
  const negative = Math.max(-3, negativeRaw);

  return {
    total: positive + negative,
    positive,
    negative,
    positiveRaw,
    negativeRaw,
    sources: uniqueSources
  };
}

export function selectImmediateSupport(supports = [], selectedId = null) {
  if (selectedId === null) return null;
  const selected = supports.find(({ id }) => id === selectedId);
  if (!selected) throw new RangeError("Suporte imediato selecionado não existe.");
  return selected;
}
