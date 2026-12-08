import {
  ATTRIBUTES,
  SKILLS,
  createInitialSkills
} from "../domain/catalog.js";
import {
  calculateAttributeProficiency,
  calculateMaxSanityPoints
} from "../domain/attributes.js";
import { calculateMaxEnergy } from "../domain/energy.js";
import { canUseSkill, trainingPointsForBonus } from "../domain/training.js";

export class ITMActor extends globalThis.Actor {
  prepareDerivedData() {
    super.prepareDerivedData();
    if (this.type !== "character") return;

    const attributes = this.system.attributes ?? {};
    for (const attribute of ATTRIBUTES) {
      const data = attributes[attribute.id];
      if (!data) continue;
      data.pa = calculateAttributeProficiency(attribute.id, data.value);
    }

    const skills = this.system.skills ?? {};
    for (const definition of SKILLS) {
      const data = skills[definition.id] ?? { bt: 0, ptSpent: 0 };
      const access = canUseSkill(definition, attributes[definition.attribute]?.value ?? 0);
      data.bt = Math.max(0, Math.min(5, Number(data.bt ?? 0)));
      data.ptSpent = trainingPointsForBonus(data.bt);
      data.unlocked = access.unlocked;
      data.canRoll = access.canRoll;
      data.effectiveBt = access.usesTraining ? data.bt : 0;
      skills[definition.id] = data;
    }

    const resources = this.system.resources ?? {};
    if (resources.ps) resources.ps.max = calculateMaxSanityPoints(attributes.san?.value ?? 0);
    if (resources.pen) {
      resources.pen.max = calculateMaxEnergy({
        constitution: attributes.con?.value ?? 0,
        level: this.system.level ?? 1,
        vigorTraining: skills.vigor?.effectiveBt ?? 0,
        bonus: this.system.energyBonus ?? 0
      });
    }
  }
}

export function initializeCharacterSource(actor) {
  if (actor.type !== "character") return;
  const skills = actor.system?.skills ?? {};
  if (Object.keys(skills).length === SKILLS.length) return;
  actor.updateSource({
    "system.skills": { ...createInitialSkills(), ...skills }
  });
}
