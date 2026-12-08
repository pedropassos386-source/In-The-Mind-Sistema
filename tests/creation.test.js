import test from "node:test";
import assert from "node:assert/strict";

import { finalizeCreation, validateCreationDraft } from "../src/domain/creation.js";
import { createContentDraft, publishContentSnapshot } from "../src/domain/content.js";

function system() {
  return {
    creationComplete: false,
    identity: {},
    attributes: Object.fromEntries(["for", "des", "con", "int", "sab", "car", "san", "hon"].map((id) => [id, { value: id === "hon" ? 0 : 10 }])),
    resources: {
      pv: { value: 1, max: 1 }, pen: { value: 10, max: 10 }, ps: { value: 50, max: 50 }
    },
    skills: { vigor: { bt: 0 } },
    level: 1,
    energyBonus: 0,
    contentAssignments: [],
    progression: {
      version: 0,
      wallets: Object.fromEntries(["pt", "psv", "pcl", "prc", "pch"].map((id) => [id, { received: 0, spent: 0 }])),
      ledger: [], acquiredNodes: []
    }
  };
}

const draft = {
  step: 5, profile: "alpha", level: 1,
  identity: { name: "Teste", pronouns: "", origin: "Vale", history: "", objectives: "" },
  attributes: { for: 15, des: 14, con: 13, int: 12, sab: 10, car: 8 }
};

test("wizard Alfa valida orçamento e gera concessões uma única vez", () => {
  assert.equal(validateCreationDraft(draft).valid, true);
  const result = finalizeCreation({
    actorId: "a", system: system(), draft, expectedVersion: 0, transactionId: "create",
    entryIds: { pt: "pt", psv: "psv", pcl: "pcl", prc: "prc", pch: "pch" },
    createdBy: "gm", worldTime: 0, realTimestamp: 1
  });
  assert.equal(result.ok, true);
  assert.equal(result.update["system.progression"].wallets.pt.received, 4);
  assert.equal(result.update["system.creationComplete"], true);
  assert.equal(result.update["system.derivedInitialized"], true);
  assert.equal(finalizeCreation({ actorId: "a", system: { ...system(), creationComplete: true }, draft, expectedVersion: 0 }).reason, "already-complete");
});

test("wizard fixa classe/raça publicada e recusa seleção ausente", () => {
  const classRecord = publishContentSnapshot(createContentDraft({
    definition: { id: "demo.class", enabled: false }, contentType: "class", definitionId: "demo.class",
    definitionVersion: "0.1.0", name: "Classe demo", createdBy: "gm", now: 1
  }), { publishedBy: "gm", now: 2 });
  const withClass = { ...structuredClone(draft), classRef: "demo.class@0.1.0" };
  const result = finalizeCreation({
    actorId: "a", system: system(), draft: withClass, availableContent: [classRecord],
    assignmentIds: { "demo.class@0.1.0": "assigned-class" }, expectedVersion: 0,
    transactionId: "create-with-class", entryIds: { pt: "pt2", psv: "psv2", pcl: "pcl2", prc: "prc2", pch: "pch2" },
    createdBy: "gm", worldTime: 1, realTimestamp: 2
  });
  assert.equal(result.ok, true);
  assert.equal(result.update["system.contentAssignments"][0].definitionVersion, "0.1.0");
  assert.equal(finalizeCreation({ actorId: "a", system: system(), draft: withClass, availableContent: [], expectedVersion: 0 }).reason, "unavailable-content-selection");
});

test("wizard Oficial não inventa concessões e preserva rascunho", () => {
  const official = structuredClone(draft);
  official.profile = "official";
  official.attributes = { for: 10, des: 10, con: 10, int: 10, sab: 10, car: 10 };
  const result = finalizeCreation({ actorId: "a", system: system(), draft: official, expectedVersion: 0 });
  assert.equal(result.ok, true);
  assert.equal(result.update["system.progression"].wallets.pt.received, 0);
  assert.equal(result.update["system.creationDraft"].identity.origin, "Vale");
});

test("wizard rejeita Alfa acima do orçamento e estado obsoleto", () => {
  const invalid = structuredClone(draft);
  invalid.attributes = { for: 15, des: 15, con: 15, int: 15, sab: 15, car: 15 };
  assert.equal(validateCreationDraft(invalid).valid, false);
  assert.equal(finalizeCreation({ actorId: "a", system: system(), draft, expectedVersion: 2 }).reason, "stale-state");
});
