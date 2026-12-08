import { SYSTEM_ID } from "../domain/catalog.js";
import { ITMActor, initializeCharacterSource } from "./actor.js";
import { ITMActorSheet } from "./sheet.js";
import { ITMStudioApp } from "../studio/app.js";
import { migrateWorldActors } from "../migrations/actor-v2.js";

export function registerFoundryHooks() {
  globalThis.Hooks.once("init", () => {
    console.info("In The Mind | Inicializando sistema 0.4.0-alpha.1 para Foundry 14.368");
    globalThis.CONFIG.Actor.documentClass = ITMActor;
    const actors = globalThis.foundry.documents.collections.Actors;
    const coreActorSheet = globalThis.foundry.appv1.sheets.ActorSheet;
    actors.unregisterSheet("core", coreActorSheet, { types: ["character"] });
    actors.registerSheet(SYSTEM_ID, ITMActorSheet, {
      types: ["character"],
      makeDefault: true,
      label: "In The Mind"
    });
    globalThis.game.settings.register(SYSTEM_ID, "ruleProfile", {
      name: "Perfil de regras",
      hint: "Oficial mantém lacunas indisponíveis; Alfa habilita somente regras experimentais identificadas.",
      scope: "world",
      config: true,
      type: String,
      choices: { official: "Oficial 0.2", alpha: "Alfa experimental" },
      default: "official",
      restricted: true
    });
    globalThis.game.settings.register(SYSTEM_ID, "studioDraft", {
      scope: "world",
      config: false,
      type: String,
      default: "",
      restricted: true
    });
    globalThis.game.settings.register(SYSTEM_ID, "schemaVersion", {
      scope: "world", config: false, type: Number, default: 1, restricted: true
    });
    globalThis.game.settings.registerMenu(SYSTEM_ID, "studio", {
      name: "ITM Studio",
      label: "Abrir Studio",
      hint: "Editar, validar, simular e publicar snapshots declarativos de conteúdo.",
      icon: "fas fa-diagram-project",
      type: ITMStudioApp,
      restricted: true
    });
  });

  globalThis.Hooks.on("preCreateActor", (actor) => initializeCharacterSource(actor));
  globalThis.Hooks.once("ready", async () => {
    if (!globalThis.game.user.isGM) return;
    const current = Number(globalThis.game.settings.get(SYSTEM_ID, "schemaVersion") ?? 1);
    if (current >= 2) return;
    const { migrated } = await migrateWorldActors();
    await globalThis.game.settings.set(SYSTEM_ID, "schemaVersion", 2);
    if (migrated > 0) globalThis.ui.notifications.info(`In The Mind: ${migrated} Actor(es) migrados para o schema 2.`);
  });
}
