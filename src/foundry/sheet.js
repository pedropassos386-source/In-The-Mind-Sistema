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
import { ITMStudioApp } from "../studio/app.js";
import { canAcquireNode } from "../domain/prerequisites.js";
import { previewSkillPromotion } from "../domain/skill-progression.js";
import { requestAuthoritativeCommand } from "./authority.js";
import { ITMCreationWizard } from "./wizard.js";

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
        const promotion = previewSkillPromotion({
          definition,
          skill: data,
          attributeValue: system.attributes[attribute.id].value,
          progression: system.progression,
          targetBt: Number(data.bt) + 1
        });
        return {
          ...definition,
          ...data,
          categoryLabel: definition.category === "common" ? "Comum" : "Técnica",
          rankName: TRAINING_RANKS[data.bt]?.name ?? "Não treinado",
          promotion,
          canPromote: promotion.ok,
          canReverse: globalThis.game.user.isGM && Number(data.bt) > 0,
          passive: data.unlocked
            ? calculatePassive({ proficiency: pa, trainingBonus: data.effectiveBt })
            : "—"
        };
      })
    }));
    const treeResponse = await fetch("systems/in-the-mind/data/studio/survival-tree.json");
    const survivalTree = await treeResponse.json();
    const acquiredNodes = system.progression?.acquiredNodes ?? [];
    const visibleNodes = survivalTree.nodes
      .filter((node) => node.visibility !== "secret" || globalThis.game.user.isGM)
      .map((node) => {
        if (node.placeholder) return { ...node, acquired: false, purchasable: false };
        const acquired = acquiredNodes.includes(node.id);
        const eligibility = canAcquireNode(node, {
          nodes: survivalTree.nodes,
          acquiredNodes,
          level: system.level,
          attributes: Object.fromEntries(Object.entries(system.attributes ?? {}).map(([id, data]) => [id, data.value])),
          gmApproved: globalThis.game.user.isGM
        });
        const wallet = system.progression?.wallets?.[node.wallet ?? "psv"] ?? { received: 0, spent: 0 };
        const affordable = Number(wallet.received) - Number(wallet.spent) >= Number(node.cost ?? 0);
        return { ...node, acquired, purchasable: !acquired && eligibility.ok && affordable };
      });
    const wallets = Object.entries(system.progression?.wallets ?? {}).map(([id, wallet]) => ({
      id,
      label: id.toUpperCase(),
      received: Number(wallet.received ?? 0),
      spent: Number(wallet.spent ?? 0),
      available: Number(wallet.received ?? 0) - Number(wallet.spent ?? 0)
    }));
    context.actor = this.actor;
    context.system = system;
    const ruleProfile = globalThis.game.settings.get("in-the-mind", "ruleProfile");
    context.itm = {
      attributes, skillGroups, resources: system.resources, wallets,
      survivalTree: { ...survivalTree, nodes: visibleNodes },
      ruleProfile,
      isAlpha: ruleProfile === "alpha",
      isGM: globalThis.game.user.isGM
    };
    return context;
  }

  activateListeners(html) {
    super.activateListeners(html);
    if (!this.isEditable) return;
    html.find("[data-action='initialize-derived']").on("click", (event) => this.#initializeDerived(event));
    html.find("[data-action='roll-skill']").on("click", (event) => this.#rollSkill(event));
    html.find("[data-action='resist']").on("click", (event) => this.#rollResistance(event));
    html.find("[data-action='open-studio']").on("click", () => new ITMStudioApp().render(true));
    html.find("[data-action='acquire-node']").on("click", (event) => this.#acquireNode(event));
    html.find("[data-action='reverse-node']").on("click", (event) => this.#reverseNode(event));
    html.find("[data-action='grant-alpha']").on("click", (event) => this.#grantAlpha(event));
    html.find("[data-action='promote-skill']").on("click", (event) => this.#promoteSkill(event));
    html.find("[data-action='reverse-skill']").on("click", (event) => this.#reverseSkill(event));
    html.find("[data-action='open-creation']").on("click", () => new ITMCreationWizard(this.actor).render(true));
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

  async #acquireNode(event) {
    event.preventDefault();
    const response = await fetch("systems/in-the-mind/data/studio/survival-tree.json");
    const tree = await response.json();
    const node = tree.nodes.find(({ id }) => id === event.currentTarget.dataset.nodeId);
    if (!node) return globalThis.ui.notifications.error("Nó não encontrado.");
    if (!globalThis.window.confirm(`Aprender ${node.title} por ${node.cost} ${tree.wallet.toUpperCase()}?`)) return;
    const result = await requestAuthoritativeCommand({
      type: "node.acquire",
      actorId: this.actor.id,
      nodeId: node.id,
      expectedVersion: this.actor.system.progression.version
    });
    if (!result.ok) return globalThis.ui.notifications.warn(`Compra recusada: ${result.reason}.`);
    await this.actor.update({ "system.progression": result.progression });
    globalThis.ui.notifications.info(`${node.title} adquirido por ${node.cost} ${tree.wallet.toUpperCase()}.`);
  }

  async #grantAlpha(event) {
    event.preventDefault();
    if (!globalThis.game.user.isGM) return;
    if (globalThis.game.settings.get("in-the-mind", "ruleProfile") !== "alpha") {
      return globalThis.ui.notifications.warn("Selecione o perfil Alfa experimental antes de conceder pontos.");
    }
    if (!globalThis.window.confirm(`Conceder diferenças do perfil Alfa até o nível ${this.actor.system.level}?`)) return;
    const result = await requestAuthoritativeCommand({
      type: "alpha.grant",
      actorId: this.actor.id,
      expectedVersion: this.actor.system.progression.version
    });
    if (!result.ok) return globalThis.ui.notifications.warn(`Concessão recusada: ${result.reason}.`);
    globalThis.ui.notifications.info("Concessões Alfa aplicadas sem apagar gastos ou histórico.");
  }

  async #reverseNode(event) {
    event.preventDefault();
    if (!globalThis.game.user.isGM) return;
    const nodeId = event.currentTarget.dataset.nodeId;
    if (!globalThis.window.confirm("Estornar este nó pelo custo histórico? Dependentes serão bloqueados.")) return;
    const result = await requestAuthoritativeCommand({
      type: "node.reverse",
      actorId: this.actor.id,
      nodeId,
      expectedVersion: this.actor.system.progression.version
    });
    if (!result.ok) return globalThis.ui.notifications.warn(`Estorno recusado: ${result.reason}.`);
    globalThis.ui.notifications.info(`Nó estornado; ${result.refunded} pontos devolvidos.`);
  }

  async #promoteSkill(event) {
    event.preventDefault();
    const skillId = event.currentTarget.dataset.skillId;
    const definition = SKILLS.find(({ id }) => id === skillId);
    const skill = this.actor.system.skills[skillId];
    const preview = previewSkillPromotion({
      definition,
      skill,
      attributeValue: this.actor.system.attributes[definition.attribute].value,
      progression: this.actor.system.progression,
      targetBt: Number(skill.bt) + 1
    });
    if (!preview.ok) return globalThis.ui.notifications.warn(`Treinamento recusado: ${preview.reason}.`);
    const message = `${definition.name}: BT ${preview.currentBt} → ${preview.targetBt}\nCusto: ${preview.cost} PT\nSaldo: ${preview.before} → ${preview.after}\n\nConfirmar?`;
    if (!globalThis.window.confirm(message)) return;
    const result = await requestAuthoritativeCommand({
      type: "skill.promote",
      actorId: this.actor.id,
      skillId,
      targetBt: preview.targetBt,
      expectedVersion: preview.progressionVersion,
      level: this.actor.system.level
    });
    if (!result.ok) return globalThis.ui.notifications.warn(`Treinamento recusado: ${result.reason}. Reabra a ficha e tente novamente.`);
    globalThis.ui.notifications.info(`${definition.name} avançou para BT ${preview.targetBt}.`);
  }

  async #reverseSkill(event) {
    event.preventDefault();
    const skillId = event.currentTarget.dataset.skillId;
    if (!globalThis.window.confirm("Estornar a última promoção desta perícia pelo custo histórico?")) return;
    const result = await requestAuthoritativeCommand({
      type: "skill.reverse",
      actorId: this.actor.id,
      skillId,
      expectedVersion: this.actor.system.progression.version,
      level: this.actor.system.level
    });
    if (!result.ok) return globalThis.ui.notifications.warn(`Estorno recusado: ${result.reason}.`);
    globalThis.ui.notifications.info(`Promoção estornada; ${result.refunded} PT devolvidos.`);
  }
}
