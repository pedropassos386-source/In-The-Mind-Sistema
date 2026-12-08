import { TRAINING_RANKS } from "./catalog.js";

export function getTrainingRank(bonus) {
  const rank = TRAINING_RANKS.find((entry) => entry.bonus === Number(bonus));
  if (!rank) throw new RangeError("BT deve estar entre 0 e 5.");
  return rank;
}

export function trainingPointsForBonus(bonus) {
  return getTrainingRank(bonus).accumulatedCost;
}

export function canUseSkill(skill, attributeValue) {
  const unlocked = Number(attributeValue) >= skill.requirement;
  return {
    unlocked,
    canRoll: unlocked || skill.category === "common",
    usesTraining: unlocked
  };
}
