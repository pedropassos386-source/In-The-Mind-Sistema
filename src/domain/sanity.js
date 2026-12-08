export const HORROR = Object.freeze({
  1: { dc: 10, successLoss: 0, failureLoss: 3 },
  2: { dc: 15, successLoss: 0, failureLoss: 6 },
  3: { dc: 20, successLoss: 3, failureLoss: 12 },
  4: { dc: 25, successLoss: 5, failureLoss: 20 },
  5: { dc: 30, successLoss: 10, failureLoss: 30 }
});

export function sanityState(current, maximum) {
  const max = Math.max(0, Number(maximum));
  const value = Math.max(0, Math.min(max, Number(current)));
  if (max === 0 || value === 0) return "collapse";
  const ratio = value / max;
  if (ratio > 0.75) return "balanced";
  if (ratio > 0.5) return "uneasy";
  if (ratio > 0.25) return "shaken";
  return "fragile";
}

export function applySanityLoss(current, loss, { wasAtZero = false } = {}) {
  const before = Math.max(0, Number(current));
  const amount = Math.max(0, Number(loss));
  const after = Math.max(0, before - amount);
  const enteredCollapse = before > 0 && after === 0 && !wasAtZero;
  return { before, loss: amount, after, enteredCollapse };
}

export function resolveHorror(grade, succeeded) {
  const definition = HORROR[grade];
  if (!definition) throw new RangeError("Grau de horror deve estar entre I e V.");
  return { grade: Number(grade), dc: definition.dc, loss: succeeded ? definition.successLoss : definition.failureLoss };
}
