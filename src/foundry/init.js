import { SYSTEM_ID } from "../domain/catalog.js";
import { ITMActor, initializeCharacterSource } from "./actor.js";
import { ITMActorSheet } from "./sheet.js";
import { ITMStudioApp } from "../studio/app.js";

export function registerFoundryHooks() {
  globalThis.Hooks.once("init", () => {
    console.info("In The Mind | Inicializando sistema 0.3.0 para Foundry 14.368");
    globalThis.CONFIG.Actor.documentClass = ITMActor;
    const actors = globalThis.foundry.documents.collections.Actors;
    const coreActorSheet = globalThis.foundry.appv1.sheets.ActorSheet;
    actors.unregisterSheet("core", coreActorSheet, { types: ["character"] });
    actors.registerSheet(SYSTEM_ID, ITMActorSheet, {
      types: ["character"],
      makeDefault: true,
      label: "In The Mind"
    });
    globalThis.game.settings.registerMenu(SYSTEM_ID, "studio", {
      name: "ITM Studio — Sandbox",
      label: "Abrir sandbox",
      hint: "Estrutura inicial somente leitura; não publica conteúdo.",
      icon: "fas fa-diagram-project",
      type: ITMStudioApp,
      restricted: true
    });
  });

  globalThis.Hooks.on("preCreateActor", (actor) => initializeCharacterSource(actor));
}
