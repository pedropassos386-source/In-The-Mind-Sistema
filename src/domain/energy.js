function finite(value, label) {
  const number = Number(value);
  if (!Number.isFinite(number)) throw new TypeError(`${label} deve ser numérico.`);
  return number;
}

export function calculateMaxEnergy({ constitution, level, vigorTraining = 0, bonus = 0 }) {
  return (
    finite(constitution, "CON") +
    finite(level, "nível") +
    3 * finite(vigorTraining, "BT Vigor") +
    finite(bonus, "bônus")
  );
}

export function spendEnergy(current, cost, { transitionSurcharge = 5 } = {}) {
  const before = finite(current, "PEN atual");
  const spent = Math.max(0, finite(cost, "custo PEN"));
  let after = before - spent;
  const enteredDebt = before >= 0 && after < 0;
  if (enteredDebt) after -= finite(transitionSurcharge, "sobretaxa");
  return { before, cost: spent, surcharge: enteredDebt ? transitionSurcharge : 0, after, enteredDebt };
}

export function recoverEnergy(current, recovery, maximum = Number.POSITIVE_INFINITY) {
  const before = finite(current, "PEN atual");
  const amount = Math.max(0, finite(recovery, "recuperação PEN"));
  const cap = maximum === Number.POSITIVE_INFINITY ? maximum : finite(maximum, "PEN máximo");
  return { before, recovery: amount, after: Math.min(cap, before + amount) };
}
