export function selectEventTrigger({ natural, selectedNatural, actionId, previousActionIds = [] }) {
  if (![1, 20].includes(Number(selectedNatural))) throw new RangeError("O mundo seleciona 1 ou 20 como extremo.");
  const extreme = Number(natural) === Number(selectedNatural);
  const duplicate = previousActionIds.includes(actionId);
  return {
    triggered: extreme && !duplicate,
    polarity: Number(selectedNatural) === 1 ? "negative" : "positive",
    reason: duplicate ? "duplicate-action" : extreme ? "selected-extreme" : "not-selected-extreme"
  };
}

export function eventDieForContext(context) {
  const dice = { minor: 6, standard: 10, severe: 12, extended: 20 };
  if (!dice[context]) throw new RangeError(`Contexto de acontecimento desconhecido: ${context}`);
  return `1d${dice[context]}`;
}
