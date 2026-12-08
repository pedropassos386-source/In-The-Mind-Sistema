import { SYSTEM_ID } from "../domain/catalog.js";
import { validateGraph, validateStudioDefinition } from "../domain/studio.js";

const FormApplicationBase = globalThis.foundry?.appv1?.api?.FormApplication ?? globalThis.FormApplication;

export class ITMStudioApp extends FormApplicationBase {
  static get defaultOptions() {
    return globalThis.foundry.utils.mergeObject(super.defaultOptions, {
      id: "itm-studio",
      title: "ITM Studio — Sandbox",
      template: `systems/${SYSTEM_ID}/templates/studio/studio.hbs`,
      width: 760,
      height: 680,
      resizable: true,
      closeOnSubmit: false,
      submitOnChange: false
    });
  }

  async getData() {
    const response = await fetch(`systems/${SYSTEM_ID}/data/studio/sandbox.json`);
    const sandbox = await response.json();
    return {
      sandbox,
      definitionValidation: validateStudioDefinition(sandbox.ability),
      graphValidation: validateGraph(sandbox.graph)
    };
  }

  async _updateObject() {
    globalThis.ui.notifications.info("O sandbox da etapa 02 é somente leitura e não publica conteúdo.");
  }
}
