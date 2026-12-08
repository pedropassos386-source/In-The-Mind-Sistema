import { ATTRIBUTES, SKILLS, TRAINING_RANKS } from "../domain/catalog.js";
import {
  calculateAttributeProficiency,
  calculateInitialSanity,
  calculateMaxSanityPoints,
  calculatePassive
} from "../domain/attributes.js";
import { calculateMaxEnergy } from "../domain/energy.js";
import { buildTest } from "../domain/rolls.js";
import { sendTransparentRoll } from "./chat.js";

const ActorSheetBase = globalThis.foundry?.appv1?.sheets?.ActorSheet ?? globalThis.ActorSheet;

function signed(value) {
  return Number(value) >= 0 ? `+${Number(value)}` : String(Number(value));
}

export class ITMActorSheet extends ActorSheetBase {
  static get defaultOptions() {
    return globalThis.foundry.utils.mergeObject(super.defaultOptions, {
      classes: ["itm", "sheet", "actor"],
      width: 900,
      height: 760,
      resizable: true,
      submitOnChange: true,
      closeOnSubmit: false,
      tabs: [{ navSelector: ".sheet-tabs", contentSelector: ".sheet-body", initial: "overview" }]
    });
  }

  get template() {
    return "systems/in-the-mind/templates/actor/character-sheet.hbs";
  }

  async getData(options = {}) {
    const context = await super.getData(options);
    const system = this.actor.system;
    const attributes = ATTRIBUTES.map((definition) => {
      const data = system.attributes[definition.id];
      return {
        ...definition,
        value: data.value,
        pa: data.pa,
        paLabel: definition.hasProficiency ? signed(data.pa) : "—"
      };
    });
    const skillGroups = ATTRIBUTES.filter(({ id }) => id !== "hon").map((attribute) => ({
      attribute,
      skills: SKILLS.filter(({ attribute: id }) => id === attribute.id).map((definition) => {
        const data = system.skills[definition.id];
        const pa = system.attributes[attribute.id].pa;
        return {
          ...definition,
          ...data,
          categoryLabel: definition.category === "common" ? "Comum" : "Técnica",
          rankName: TRAINING_RANKS[data.bt]?.name ?? "Não treinado",
          passive: data.unlocked
            ? calculatePassive({ proficiency: pa, trainingBonus: data.effectiveBt })
            : "—"
        };
      })
    }));
    context.actor = this.actor;
    context.system = system;
    context.itm = { attributes, skillGroups, resources: system.resources };
    return context;
  }

  activateListeners(html) {
    super.activateListeners(html);
    if (!this.isEditable) return;
    html.find("[data-action='initialize-derived']").on("click", (event) => this.#initializeDerived(event));
    html.find("[data-action='roll-skill']").on("click", (event) => this.#rollSkill(event));
    html.find("[data-action='resist']").on("click", (event) => this.#rollResistance(event));
  }

  async #initializeDerived(event) {
    event.preventDefault();
    const { attributes, resources, level, energyBonus, skills } = this.actor.system;
    const sanity = calculateInitialSanity(attributes.int.value, attributes.sab.value);
    const maxSanityPoints = calculateMaxSanityPoints(sanity);
    const maxEnergy = calculateMaxEnergy({
      constitution: attributes.con.value,
      level,
      vigorTraining: skills.vigor?.effectiveBt ?? 0,
      bonus: energyBonus
    });
    await this.actor.update({
      "system.attributes.san.value": sanity,
      "system.resources.ps.value": maxSanityPoints,
      "system.resources.ps.max": maxSanityPoints,
      "system.resources.pen.value": maxEnergy,
      "system.resources.pen.max": maxEnergy,
      "system.resources.pv.value": Math.min(resources.pv.value, resources.pv.max)
    });
  }

  async #rollSkill(event) {
    event.preventDefault();
    const definition = SKILLS.find(({ id }) => id === event.currentTarget.dataset.skillId);
    if (!definition) return;
    const skill = this.actor.system.skills[definition.id];
    if (!skill.canRoll) {
      return globalThis.ui.notifications.warn("Técnica bloqueada não pode produzir efeito especial.");
    }
    const proficiency = calculateAttributeProficiency(
      definition.attribute,
      this.actor.system.attributes[definition.attribute].value
    );
    const test = buildTest({ proficiency, trainingBonus: skill.effectiveBt, kind: "skill" });
    return sendTransparentRoll({ actor: this.actor, label: definition.name, test });
  }

  async #rollResistance(event) {
    event.preventDefault();
    const attributeId = event.currentTarget.dataset.attributeId;
    if (attributeId === "hon") return;
    const rawPir = globalThis.window.prompt("PIR (0 a 5), atribuído antes da rolagem:", "0");
    if (rawPir === null) return;
    const pir = Math.max(0, Math.min(5, Number(rawPir) || 0));
    const value = this.actor.system.attributes[attributeId].value;
    const test = buildTest({
      proficiency: calculateAttributeProficiency(attributeId, value),
      trainingBonus: 5,
      pir,
      kind: "resist"
    });
    const label = `Resistir — ${attributeId.toUpperCase()}`;
    return sendTransparentRoll({ actor: this.actor, label, test });
  }
}
