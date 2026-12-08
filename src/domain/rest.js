function floorPercent(maximum, ratio) {
  return Math.floor(Math.max(0, Number(maximum)) * ratio);
}

export function resolveRest({ type, pv, maximumPv, conProficiency = 0, recoveryTraining = 0, exhaustion = 0, energy, energyRecovery = 0 }) {
  const before = { pv: Number(pv), ps: null, exhaustion: Number(exhaustion), energy: Number(energy) };
  let healing = 0;
  let exhaustionRemoved = 0;
  if (type === "short") healing = Math.max(0, floorPercent(maximumPv, 0.1) + Number(conProficiency) + Number(recoveryTraining));
  else if (type === "long-adequate") {
    healing = Math.max(0, floorPercent(maximumPv, 0.5) + Number(conProficiency) + Number(recoveryTraining));
    exhaustionRemoved = Math.min(1, Math.max(0, Number(exhaustion)));
  } else if (type === "long-precarious") healing = floorPercent(maximumPv, 0.1);
  else if (type === "recovery-42h") {
    healing = Math.max(0, Number(maximumPv) - Number(pv));
    exhaustionRemoved = Math.max(0, Number(exhaustion));
  } else throw new RangeError(`Tipo de descanso desconhecido: ${type}`);

  return {
    type,
    durationHours: type === "short" ? 1 : type === "recovery-42h" ? 42 : 8,
    before,
    after: {
      pv: Math.min(Number(maximumPv), Number(pv) + healing),
      exhaustion: Math.max(0, Number(exhaustion) - exhaustionRemoved),
      energy: Number(energy) + Math.max(0, Number(energyRecovery))
    },
    healing,
    exhaustionRemoved,
    sanityRecovered: 0,
    warnings: type === "long-precarious" ? ["Qualidade e precedência das penalidades de privação permanecem pendentes."] : []
  };
}

export function advanceReserve(current, ratePerHour, hours, modifiers = 1) {
  const consumed = Math.max(0, Number(ratePerHour) * Number(hours) * Number(modifiers));
  return { before: Number(current), consumed, after: Math.max(0, Number(current) - consumed) };
}
