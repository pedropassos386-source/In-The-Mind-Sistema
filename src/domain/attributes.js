import { ATTRIBUTES } from "./catalog.js";

function finiteNumber(value, label) {
  const number = Number(value);
  if (!Number.isFinite(number)) throw new TypeError(`${label} deve ser numérico.`);
  return number;
}

export function calculateAttributeProficiency(attributeId, value) {
  const attribute = ATTRIBUTES.find(({ id }) => id === attributeId);
  if (!attribute) throw new RangeError(`Atributo desconhecido: ${attributeId}`);
  if (!attribute.hasProficiency) return null;
  return Math.floor((finiteNumber(value, attribute.label) - 10) / 2);
}

export function calculateInitialSanity(intelligence, wisdom) {
  return Math.floor(
    (finiteNumber(intelligence, "INT") + finiteNumber(wisdom, "SAB")) / 2
  );
}

export function calculateMaxSanityPoints(sanity) {
  return Math.max(0, finiteNumber(sanity, "SAN") * 5);
}

export function calculatePassive({ proficiency = 0, trainingBonus = 0, advantage = "normal" }) {
  const adjustment = advantage === "advantage" ? 5 : advantage === "disadvantage" ? -5 : 0;
  return 10 + finiteNumber(proficiency, "PA") + finiteNumber(trainingBonus, "BT") + adjustment;
}
