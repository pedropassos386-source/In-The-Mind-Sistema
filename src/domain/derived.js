import { calculateInitialSanity, calculateMaxSanityPoints } from "./attributes.js";
import { calculateMaxEnergy } from "./energy.js";

function finite(value, label) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) throw new TypeError(`${label} deve ser numérico.`);
  return parsed;
}

function cappedCurrent(current, nextMaximum) {
  return Math.min(finite(current, "Valor atual"), finite(nextMaximum, "Valor máximo"));
}

export function derivedMaximums(system) {
  const attributes = system?.attributes ?? {};
  const skills = system?.skills ?? {};
  const sanity = finite(attributes.san?.value ?? 0, "SAN");
  return {
    ps: calculateMaxSanityPoints(sanity),
    pen: calculateMaxEnergy({
      constitution: finite(attributes.con?.value ?? 0, "CON"),
      level: finite(system?.level ?? 1, "Nível"),
      vigorTraining: finite(skills.vigor?.effectiveBt ?? skills.vigor?.bt ?? 0, "BT Vigor"),
      bonus: finite(system?.energyBonus ?? 0, "Bônus PEN")
    })
  };
}

export function initializeDerivedState(system) {
  if (system?.derivedInitialized) return { ok: false, reason: "already-initialized" };
  const sanity = calculateInitialSanity(
    finite(system?.attributes?.int?.value, "INT"),
    finite(system?.attributes?.sab?.value, "SAB")
  );
  const prepared = structuredClone(system);
  prepared.attributes.san.value = sanity;
  const maximums = derivedMaximums(prepared);
  return {
    ok: true,
    sanity,
    maximums,
    update: {
      "system.attributes.san.value": sanity,
      "system.resources.ps.max": maximums.ps,
      "system.resources.ps.value": maximums.ps,
      "system.resources.pen.max": maximums.pen,
      "system.resources.pen.value": maximums.pen,
      "system.resources.pv.value": cappedCurrent(prepared.resources.pv.value, prepared.resources.pv.max),
      "system.derivedInitialized": true
    }
  };
}

export function recalculateDerivedState(system) {
  const maximums = derivedMaximums(system);
  return {
    ok: true,
    maximums,
    update: {
      "system.resources.ps.max": maximums.ps,
      "system.resources.ps.value": cappedCurrent(system.resources.ps.value, maximums.ps),
      "system.resources.pen.max": maximums.pen,
      "system.resources.pen.value": cappedCurrent(system.resources.pen.value, maximums.pen),
      "system.resources.pv.value": cappedCurrent(system.resources.pv.value, system.resources.pv.max)
    }
  };
}
