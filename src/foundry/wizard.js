import { ATTRIBUTES } from "../domain/catalog.js";
import { validateCreationDraft } from "../domain/creation.js";
import { alphaWalletsAtLevel } from "../domain/progression.js";
import { requestAuthoritativeCommand } from "./authority.js";
import { worldContentCatalog } from "./content.js";

const FormApplicationBase = globalThis.foundry?.appv1?.api?.FormApplication ?? globalThis.FormApplication;

export class ITMCreationWizard extends FormApplicationBase {
  constructor(actor, options = {}) {
    super(actor, options);
    this.actor = actor;
  }

  static get defaultOptions() {
    return globalThis.foundry.utils.mergeObject(super.defaultOptions, {
      id: "itm-creation-wizard",
      title: "In The Mind — Criação",
      template: "systems/in-the-mind/templates/wizard/creation.hbs",
      width: 720,
      height: 680,
      resizable: true,
      closeOnSubmit: false
    });
  }

  async getData() {
    const system = this.actor.system;
    const saved = structuredClone(system.creationDraft ?? {});
    const draft = {
      step: Number(saved.step ?? 1),
      profile: saved.profile ?? system.profile ?? "official",
      level: Number(saved.level ?? system.level ?? 1),
      identity: { name: this.actor.name, ...system.identity, ...(saved.identity ?? {}) },
      attributes: Object.fromEntries(ATTRIBUTES.filter(({ id }) => !["san", "hon"].includes(id)).map(({ id }) => [id, Number(saved.attributes?.[id] ?? system.attributes[id].value)])),
      classRef: saved.classRef ?? system.contentSelections?.classRef ?? "",
      raceRef: saved.raceRef ?? system.contentSelections?.raceRef ?? "",
      subclassRef: saved.subclassRef ?? "",
      lineageRef: saved.lineageRef ?? "",
      skillNotes: saved.skillNotes ?? "",
      distributionNotes: saved.distributionNotes ?? "",
      psychology: { ...(system.psychology ?? {}), ...(saved.psychology ?? {}) },
      equipmentNotes: saved.equipmentNotes ?? ""
    };
    const validation = validateCreationDraft(draft);
    const wallets = Object.entries(alphaWalletsAtLevel(draft.level)).map(([id, received]) => ({ id: id.toUpperCase(), received }));
    return {
      actor: this.actor,
      draft,
      validation,
      attributes: ATTRIBUTES.filter(({ id }) => !["san", "hon"].includes(id)).map((attribute) => ({ ...attribute, value: draft.attributes[attribute.id] })),
      wallets,
      classOptions: worldContentCatalog({ status: "published", contentType: "class" }).map(({ record }) => ({ value: `${record.definitionId}@${record.definitionVersion}`, label: `${record.name} (${record.definitionVersion})` })),
      raceOptions: worldContentCatalog({ status: "published", contentType: "race" }).map(({ record }) => ({ value: `${record.definitionId}@${record.definitionVersion}`, label: `${record.name} (${record.definitionVersion})` })),
      isGM: globalThis.game.user.isGM,
      isAlpha: draft.profile === "alpha"
    };
  }

  activateListeners(html) {
    super.activateListeners(html);
    html.find("[data-action='wizard-next']").on("click", (event) => this.#navigate(event, 1));
    html.find("[data-action='wizard-back']").on("click", (event) => this.#navigate(event, -1));
    html.find("[data-action='wizard-finish']").on("click", (event) => this.#finish(event));
  }

  async _updateObject() {}

  #collect(step = null) {
    const saved = this.actor.system.creationDraft ?? {};
    const value = (name, fallback = "") => this.element.find(`[name='${name}']`).val() ?? fallback;
    return {
      step: step ?? Number(value("step", 1)),
      profile: String(value("profile", saved.profile ?? "official")),
      level: Number(value("level", saved.level ?? this.actor.system.level ?? 1)),
      identity: {
        name: String(value("identity.name", saved.identity?.name ?? this.actor.name)),
        pronouns: String(value("identity.pronouns", saved.identity?.pronouns ?? "")),
        origin: String(value("identity.origin", saved.identity?.origin ?? "")),
        history: String(value("identity.history", saved.identity?.history ?? "")),
        objectives: String(value("identity.objectives", saved.identity?.objectives ?? ""))
      },
      attributes: Object.fromEntries(["for", "des", "con", "int", "sab", "car"].map((id) => [id, Number(value(`attributes.${id}`, saved.attributes?.[id] ?? this.actor.system.attributes[id].value))])),
      classRef: String(value("classRef", saved.classRef ?? "")),
      raceRef: String(value("raceRef", saved.raceRef ?? "")),
      subclassRef: String(value("subclassRef", saved.subclassRef ?? "")),
      lineageRef: String(value("lineageRef", saved.lineageRef ?? "")),
      skillNotes: String(value("skillNotes", saved.skillNotes ?? "")),
      distributionNotes: String(value("distributionNotes", saved.distributionNotes ?? "")),
      psychology: {
        fears: String(value("psychology.fears", saved.psychology?.fears ?? "")),
        traumas: String(value("psychology.traumas", saved.psychology?.traumas ?? "")),
        likes: String(value("psychology.likes", saved.psychology?.likes ?? "")),
        comforts: String(value("psychology.comforts", saved.psychology?.comforts ?? ""))
      },
      equipmentNotes: String(value("equipmentNotes", saved.equipmentNotes ?? ""))
    };
  }

  async #navigate(event, direction) {
    event.preventDefault();
    if (!globalThis.game.user.isGM) return globalThis.ui.notifications.warn("O Mestre precisa salvar a criação.");
    const current = Number(this.element.find("[name='step']").val() ?? 1);
    const next = Math.max(1, Math.min(9, current + direction));
    await this.actor.update({ "system.creationDraft": this.#collect(next) }, { itmAuthority: true });
    this.render();
  }

  async #finish(event) {
    event.preventDefault();
    const draft = this.#collect(9);
    if (!globalThis.game.user.isGM) return globalThis.ui.notifications.warn("A finalização exige o Mestre.");
    const result = await requestAuthoritativeCommand({
      type: "creation.finalize",
      actorId: this.actor.id,
      draft,
      expectedVersion: this.actor.system.progression.version,
    });
    if (!result.ok) return globalThis.ui.notifications.error(`Criação não concluída: ${result.reason}. ${(result.errors ?? []).join(" ")}`);
    globalThis.ui.notifications.info("Criação concluída sem concessões duplicadas.");
    this.close();
  }
}
