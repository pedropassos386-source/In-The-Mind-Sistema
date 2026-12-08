import test from "node:test";
import assert from "node:assert/strict";

import { createContentDraft, publishContentSnapshot } from "../src/domain/content.js";
import { executeActorCommand } from "../src/engine/authority.js";

const authority = { isGM: true, userId: "gm", worldTime: 42 };
function ids() { let id = 0; return () => `id-${++id}`; }
function actorSystem() {
  return {
    profile: "alpha", level: 1,
    attributes: { for: { value: 12 } }, skills: {},
    resources: { pen: { value: 10, max: 10 }, pv: { value: 5, max: 10 } },
    conditions: [], actionLog: [], contentAssignments: [],
    progression: {
      version: 0,
      wallets: { pt: { received: 4, spent: 0 }, psv: { received: 3, spent: 0 }, pcl: { received: 3, spent: 0 }, prc: { received: 2, spent: 0 }, pch: { received: 0, spent: 0 } },
      ledger: [], acquiredNodes: [], milestones: []
    }
  };
}

function publish(definition, metadata) {
  return publishContentSnapshot(createContentDraft({
    definition, definitionVersion: "0.1.0", profile: "sandbox", visibility: "gm",
    createdBy: "gm", now: 1, ...metadata
  }), { publishedBy: "gm", now: 2 });
}

test("fatia Studio publica, atribui, adquire, executa e persiste após reabertura", () => {
  const ability = publish({
    id: "demo.focus", enabled: false,
    costs: [{ resource: "pen", amount: 2 }],
    steps: [{ preset: "resource.restore", resource: "pv", amount: 2 }]
  }, { contentType: "ability", definitionId: "demo.focus", name: "Foco demonstrativo" });
  const treeRecord = publish({
    id: "demo.new-tree", title: "Árvore inédita", wallet: "psv",
    nodes: [{ id: "root", title: "Raiz", cost: 1, abilityRef: { id: "demo.focus", version: "0.1.0" } }],
    edges: []
  }, { contentType: "tree", definitionId: "demo.new-tree", name: "Árvore inédita", dependencies: [{ id: "demo.focus", version: "0.1.0" }] });

  let state = actorSystem();
  const idFactory = ids();
  const treeAssignment = executeActorCommand({
    command: { type: "content.assign", actorId: "actor", expectedVersion: 0, transactionId: "assign-tree" },
    actorSystem: state, authority, contentRecord: treeRecord, idFactory
  });
  state = { ...state, contentAssignments: treeAssignment.update["system.contentAssignments"], progression: treeAssignment.update["system.progression"] };
  const abilityAssignment = executeActorCommand({
    command: { type: "content.assign", actorId: "actor", expectedVersion: 1, transactionId: "assign-ability" },
    actorSystem: state, authority, contentRecord: ability, idFactory
  });
  state = { ...state, contentAssignments: abilityAssignment.update["system.contentAssignments"], progression: abilityAssignment.update["system.progression"] };

  const tree = { ...treeRecord.definition, contentRef: { definitionId: treeRecord.definitionId, definitionVersion: treeRecord.definitionVersion } };
  const purchase = executeActorCommand({
    command: { type: "node.acquire", actorId: "actor", nodeId: "root", expectedVersion: 2, transactionId: "buy-root" },
    actorSystem: state, authority, tree, idFactory
  });
  assert.equal(purchase.ok, true);
  assert.deepEqual(purchase.update["system.progression"].acquiredNodes, ["demo.new-tree@0.1.0:root"]);
  state = { ...state, progression: purchase.update["system.progression"] };

  const execution = executeActorCommand({
    command: { type: "ability.execute", actorId: "actor", assignmentId: abilityAssignment.reference.assignmentId, expectedVersion: 3, transactionId: "use-focus" },
    actorSystem: state, authority, abilityRecord: ability, idFactory
  });
  assert.equal(execution.ok, true);
  const reopened = structuredClone({ ...state, resources: execution.update["system.resources"], actionLog: execution.update["system.actionLog"], progression: execution.update["system.progression"] });
  assert.equal(reopened.resources.pen.value, 8);
  assert.equal(reopened.resources.pv.value, 7);
  assert.equal(reopened.actionLog[0].definitionVersion, "0.1.0");
  assert.equal(reopened.progression.acquiredNodes[0], "demo.new-tree@0.1.0:root");
});
