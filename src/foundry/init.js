import { SYSTEM_ID } from "../domain/catalog.js";
import { ITMActor, initializeCharacterSource } from "./actor.js";
import { ITMActorSheet } from "./sheet.js";
import { ITMStudioApp } from "../studio/app.js";
import { migrateWorldActors } from "../migrations/actor-v2.js";
import { migrateWorldActorsV3 } from "../migrations/actor-v3.js";
import { migrateWorldActorsV4 } from "../migrations/actor-v4.js";
import { migrateWorldActorsV5 } from "../migrations/actor-v5.js";
import { migrateWorldActorsV6 } from "../migrations/actor-v6.js";
import { hasProtectedActorMutation, registerAuthoritySocket } from "./authority.js";

export function registerFoundryHooks() {
  globalThis.Hooks.once("init", () => {
    console.info("In The Mind | Inicializando sistema 0.5.0-alpha.0 para Foundry 14.368");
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
    globalThis.game.settings.register(SYSTEM_ID, "studioTreeDraft", {
      scope: "world", config: false, type: String, default: "", restricted: true
    });
    globalThis.game.settings.register(SYSTEM_ID, "studioSelectedAbility", {
      scope: "world", config: false, type: String, default: "", restricted: true
    });
    globalThis.game.settings.register(SYSTEM_ID, "studioSelectedTree", {
      scope: "world", config: false, type: String, default: "", restricted: true
    });
    globalThis.game.settings.register(SYSTEM_ID, "studioSelectedClass", {
      scope: "world", config: false, type: String, default: "", restricted: true
    });
    globalThis.game.settings.register(SYSTEM_ID, "studioSelectedRace", {
      scope: "world", config: false, type: String, default: "", restricted: true
    });
    globalThis.game.settings.register(SYSTEM_ID, "studioSelectedEventTable", {
      scope: "world", config: false, type: String, default: "", restricted: true
    });
    globalThis.game.settings.register(SYSTEM_ID, "studioArchivedKeys", {
      scope: "world", config: false, type: String, default: "[]", restricted: true
    });
    globalThis.game.settings.register(SYSTEM_ID, "schemaVersion", {
      scope: "world", config: false, type: Number, default: 1, restricted: true
    });
    globalThis.game.settings.register(SYSTEM_ID, "enableDemoContent", {
      name: "Habilitar conteúdo demonstrativo",
      hint: "Expõe fixtures sandbox para testes. Não as transforma em regras oficiais.",
      scope: "world",
      config: true,
      type: Boolean,
      default: false,
      restricted: true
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
  globalThis.Hooks.on("preUpdateActor", (_actor, changes, options, userId) => {
    if (!hasProtectedActorMutation(changes)) return true;
    const requester = globalThis.game.users.get(userId);
    if (options?.itmAuthority && requester?.isGM) return true;
    if (userId === globalThis.game.user.id) {
      globalThis.ui.notifications.warn("Campos de regras só podem mudar por uma transação autorizada do Mestre.");
    }
    return false;
  });
  globalThis.Hooks.on("preUpdateItem", (item, changes, options, userId) => {
    if (item.type !== "contentDefinition") return true;
    const requester = globalThis.game.users.get(userId);
    if (!requester?.isGM || !options?.itmContentPublish) return false;
    if (item.system?.status === "published" || item.system?.payload?.status === "published") {
      globalThis.ui.notifications.warn("Snapshots publicados são imutáveis; duplique para criar uma revisão.");
      return false;
    }
    return true;
  });
  globalThis.Hooks.once("ready", async () => {
    registerAuthoritySocket();
    if (!globalThis.game.user.isGM) return;
    const current = Number(globalThis.game.settings.get(SYSTEM_ID, "schemaVersion") ?? 1);
    if (current >= 6) return;
    let migrated = 0;
    if (current < 2) migrated += (await migrateWorldActors()).migrated;
    if (current < 3) migrated += (await migrateWorldActorsV3()).migrated;
    if (current < 4) migrated += (await migrateWorldActorsV4()).migrated;
    if (current < 5) migrated += (await migrateWorldActorsV5()).migrated;
    migrated += (await migrateWorldActorsV6()).migrated;
    await globalThis.game.settings.set(SYSTEM_ID, "schemaVersion", 6);
    if (migrated > 0) globalThis.ui.notifications.info(`In The Mind: ${migrated} migração(ões) de Actor aplicadas até o schema 6.`);
  });
}
