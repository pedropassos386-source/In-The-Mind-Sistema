import test from "node:test";
import assert from "node:assert/strict";

class ActorStub {
  constructor({ type = "character", system = {} } = {}) {
    this.type = type;
    this.system = system;
  }

  prepareDerivedData() {}

  updateSource(update) {
    if (update["system.skills"]) this.system.skills = update["system.skills"];
  }
}

class ActorSheetStub {
  static get defaultOptions() { return {}; }
  async getData() { return {}; }
  activateListeners() {}
}

class FormApplicationStub {
  static get defaultOptions() { return {}; }
}

const callbacks = { once: new Map(), on: new Map() };
const calls = { sheets: [], menus: [] };
const settingValues = new Map([["in-the-mind.studioDraft", ""], ["in-the-mind.ruleProfile", "official"]]);

globalThis.Actor = ActorStub;
globalThis.ActorSheet = ActorSheetStub;
globalThis.FormApplication = FormApplicationStub;
globalThis.Hooks = {
  once(name, callback) { callbacks.once.set(name, callback); },
  on(name, callback) { callbacks.on.set(name, callback); }
};
globalThis.CONFIG = { Actor: {} };
const ActorsCollectionStub = {
  unregisterSheet(...args) { calls.sheets.push(["unregister", ...args]); },
  registerSheet(...args) { calls.sheets.push(["register", ...args]); }
};
globalThis.game = {
  settings: {
    registerMenu(...args) { calls.menus.push(args); },
    register() {},
    get(id, key) { return settingValues.get(`${id}.${key}`); },
    set(id, key, value) { settingValues.set(`${id}.${key}`, value); }
  }
};
globalThis.foundry = {
  documents: {
    collections: { Actors: ActorsCollectionStub }
  },
  appv1: {
    sheets: { ActorSheet: ActorSheetStub },
    api: { FormApplication: FormApplicationStub }
  },
  utils: {
    mergeObject(original, extension) { return { ...original, ...extension }; }
  }
};

await import("../src/main.js");

test("bootstrap registra hooks sem depender de D&D5e", () => {
  assert.equal(callbacks.once.has("init"), true);
  assert.equal(callbacks.on.has("preCreateActor"), true);
  callbacks.once.get("init")();
  assert.equal(CONFIG.Actor.documentClass.name, "ITMActor");
  assert.equal(calls.sheets.some(([kind, id]) => kind === "register" && id === "in-the-mind"), true);
  assert.equal(calls.menus.some(([id, key]) => id === "in-the-mind" && key === "studio"), true);
});

test("Actor derivado calcula PA, PS, PEN e catálogo completo", () => {
  const skills = Object.fromEntries(
    [
      "levantamento", "empurrar", "arrombamento", "atletismo", "agarrar", "derrubar",
      "imobilizar", "destruicao"
    ].map((id) => [id, { bt: 0, ptSpent: 0 }])
  );
  skills.vigor = { bt: 2, ptSpent: 3 };
  const attributes = Object.fromEntries(
    ["for", "des", "con", "int", "sab", "car", "san"].map((id) => [id, { value: 10 }])
  );
  attributes.con.value = 16;
  attributes.san.value = 12;
  attributes.hon = { value: 0 };
  const actor = new CONFIG.Actor.documentClass({
    system: {
      attributes,
      resources: { ps: { value: 60, max: 60 }, pen: { value: 20, max: 20 } },
      level: 3,
      energyBonus: 0,
      skills
    }
  });
  actor.prepareDerivedData();
  assert.equal(actor.system.attributes.con.pa, 3);
  assert.equal(actor.system.attributes.hon.pa, null);
  assert.equal(actor.system.resources.ps.max, 60);
  assert.equal(actor.system.resources.pen.max, 25);
  assert.equal(Object.keys(actor.system.skills).length, 70);
});
