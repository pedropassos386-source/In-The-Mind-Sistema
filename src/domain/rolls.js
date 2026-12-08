import { aggregateAuxiliaryModifiers, resolveAdvantage } from "./modifiers.js";

function number(value, label) {
  const parsed = Number(value ?? 0);
  if (!Number.isFinite(parsed)) throw new TypeError(`${label} deve ser numérico.`);
  return parsed;
}

export function buildTest({
  proficiency = 0,
  trainingBonus = 0,
  pir = 0,
  pis = 0,
  structural = 0,
  auxiliarySources = [],
  advantages = 0,
  disadvantages = 0,
  kind = "skill"
} = {}) {
  const auxiliary = aggregateAuxiliaryModifiers(auxiliarySources);
  const parts = {
    proficiency: number(proficiency, "PA"),
    trainingBonus: kind === "resist" ? 0 : number(trainingBonus, "BT"),
    pir: number(pir, "PIR"),
    pis: number(pis, "PIS"),
    structural: number(structural, "modificador estrutural"),
    auxiliary: auxiliary.total
  };
  const bonus = Object.values(parts).reduce((sum, value) => sum + value, 0);
  const advantage = resolveAdvantage({ advantages, disadvantages });
  const dice = advantage === "advantage" ? "2d20kh" : advantage === "disadvantage" ? "2d20kl" : "1d20";
  return {
    kind,
    formula: `${dice} ${bonus < 0 ? "-" : "+"} ${Math.abs(bonus)}`,
    bonus,
    advantage,
    parts,
    auxiliary
  };
}
