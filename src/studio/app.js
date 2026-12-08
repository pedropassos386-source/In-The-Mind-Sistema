import { SYSTEM_ID } from "../domain/catalog.js";
import { validateGraph, validateStudioDefinition } from "../domain/studio.js";
import { executeAbility } from "../engine/ability.js";

const FormApplicationBase = globalThis.foundry?.appv1?.api?.FormApplication ?? globalThis.FormApplication;

export class ITMStudioApp extends FormApplicationBase {
  static get defaultOptions() {
    return globalThis.foundry.utils.mergeObject(super.defaultOptions, {
      id: "itm-studio",
      title: "ITM Studio — Alfa",
      template: `systems/${SYSTEM_ID}/templates/studio/studio.hbs`,
      width: 760,
      height: 680,
      resizable: true,
      closeOnSubmit: false,
      submitOnChange: false
    });
  }

  async getData() {
    const [sandbox, tree, demoAbility, presets] = await Promise.all(
      ["sandbox.json", "survival-tree.json", "demo-ability.json", "presets.json"].map(async (file) => {
        const response = await fetch(`systems/${SYSTEM_ID}/data/studio/${file}`);
        return response.json();
      })
    );
    const storedDraft = globalThis.game.settings.get(SYSTEM_ID, "studioDraft");
    const draftText = storedDraft || JSON.stringify(demoAbility, null, 2);
    let draft;
    let draftError = null;
    try { draft = JSON.parse(draftText); } catch (error) { draftError = error.message; }
    const definitionValidation = draft ? validateStudioDefinition(draft) : { valid: false, errors: [draftError] };
    const simulation = draft && definitionValidation.valid
      ? executeAbility(draft, { resources: { pen: { value: 2, max: 20 }, pv: { value: 4, max: 12 } }, conditions: [] }, { preview: true, references: { "actor.paCon": 2 } })
      : null;
    return {
      sandbox,
      tree,
      presets,
      draftText,
      draftError,
      definitionValidation,
      graphValidation: validateGraph(tree),
      simulation,
      ruleProfile: globalThis.game.settings.get(SYSTEM_ID, "ruleProfile")
    };
  }

  activateListeners(html) {
    super.activateListeners(html);
    html.find("[data-action='simulate']").on("click", (event) => this.#simulate(event));
    html.find("[data-action='publish']").on("click", (event) => this.#publish(event));
  }

  async _updateObject(_event, formData) {
    const text = String(formData.draft ?? "");
    try {
      const draft = JSON.parse(text);
      const validation = validateStudioDefinition(draft);
      if (!validation.valid) throw new Error(validation.errors.join(" "));
      await globalThis.game.settings.set(SYSTEM_ID, "studioDraft", JSON.stringify(draft, null, 2));
      globalThis.ui.notifications.info("Rascunho validado e salvo no mundo.");
      this.render();
    } catch (error) {
      globalThis.ui.notifications.error(`Rascunho não salvo: ${error.message}`);
    }
  }

  async #simulate(event) {
    event.preventDefault();
    await this.submit({ preventClose: true, preventRender: true });
    this.render();
  }

  async #publish(event) {
    event.preventDefault();
    if (!globalThis.game.user.isGM) return globalThis.ui.notifications.error("Somente o Mestre publica conteúdo.");
    const text = this.element.find("textarea[name='draft']").val();
    try {
      const draft = JSON.parse(text);
      const validation = validateStudioDefinition(draft);
      if (!validation.valid) throw new Error(validation.errors.join(" "));
      await globalThis.Item.create({
        name: draft.name,
        type: "contentDefinition",
        system: {
          status: "published",
          sourceRule: draft.status ?? "delegated-design",
          description: draft.description ?? "",
          definitionId: draft.id,
          definitionVersion: draft.version,
          contentType: "ability",
          payload: structuredClone(draft)
        }
      });
      globalThis.ui.notifications.info(`Snapshot ${draft.id}@${draft.version} publicado como Item do mundo.`);
    } catch (error) {
      globalThis.ui.notifications.error(`Publicação recusada: ${error.message}`);
    }
  }
}
