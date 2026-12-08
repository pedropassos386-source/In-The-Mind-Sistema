import { SYSTEM_ID } from "../domain/catalog.js";
import { ITMActor, initializeCharacterSource } from "./actor.js";
import { ITMActorSheet } from "./sheet.js";
import { ITMStudioApp } from "../studio/app.js";

export function registerFoundryHooks() {
  globalThis.Hooks.once("init", () => {
    console.info("In The Mind | Inicializando sistema 0.2.0");
    globalThis.CONFIG.Actor.documentClass = ITMActor;
    globalThis.Actors.unregisterSheet("core", globalThis.ActorSheet, { types: ["character"] });
    globalThis.Actors.registerSheet(SYSTEM_ID, ITMActorSheet, {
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
