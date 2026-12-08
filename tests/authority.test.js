import test from "node:test";
import assert from "node:assert/strict";

import { executeActorCommand } from "../src/engine/authority.js";

function actorSystem() {
  return {
    level: 1,
    attributes: { for: { value: 16 } },
    skills: { atletismo: { bt: 0 } },
    progression: {
      version: 0,
      wallets: {
        pt: { received: 4, spent: 0 }, psv: { received: 3, spent: 0 },
        pcl: { received: 0, spent: 0 }, prc: { received: 0, spent: 0 }, pch: { received: 0, spent: 0 }
      },
      ledger: [], acquiredNodes: ["root"]
    },
    resources: { pen: { value: 10, max: 10 }, pv: { value: 5, max: 10 } },
    conditions: [], contentAssignments: [], actionLog: []
  };
}

const authority = { isGM: true, userId: "gm", worldTime: 10 };
const tree = {
  wallet: "psv",
  nodes: [
    { id: "root", cost: 0 },
    { id: "camp", title: "Acampamento", cost: 2, prerequisite: { node: "root" } },
    { id: "shelter", title: "Abrigo", cost: 1, prerequisite: { node: "camp" } }
  ]
};

function ids() {
  let value = 0;
  return () => `id-${++value}`;
}

test("comando autoritativo exige GM e produz update revalidado", () => {
  const command = { type: "skill.promote", actorId: "a1", skillId: "atletismo", targetBt: 1, expectedVersion: 0, transactionId: "tx1" };
  assert.equal(executeActorCommand({ command, actorSystem: actorSystem(), authority: { isGM: false }, idFactory: ids() }).reason, "gm-required");
  const result = executeActorCommand({ command, actorSystem: actorSystem(), authority, idFactory: ids() });
  assert.equal(result.ok, true);
  assert.equal(result.update["system.skills.atletismo.bt"], 1);
  assert.equal(result.update["system.progression"].version, 1);
});

test("atribuição fixa versão publicada e execução é idempotente", () => {
  const contentRecord = {
    status: "published", contentType: "ability", definitionId: "demo.restore", definitionVersion: "0.1.0"
  };
  const assign = executeActorCommand({
    command: { type: "content.assign", actorId: "a1", expectedVersion: 0, transactionId: "assign" },
    actorSystem: actorSystem(), authority, contentRecord, idFactory: ids()
  });
  assert.equal(assign.ok, true);
  assert.equal(assign.reference.definitionVersion, "0.1.0");

  const assignedSystem = {
    ...actorSystem(),
    progression: assign.update["system.progression"],
    contentAssignments: assign.update["system.contentAssignments"]
  };
  const abilityRecord = {
    ...contentRecord,
    definition: { costs: [{ resource: "pen", amount: 2 }], steps: [{ preset: "resource.restore", resource: "pv", amount: 3 }] }
  };
  const command = {
    type: "ability.execute", actorId: "a1", assignmentId: assign.reference.assignmentId,
    expectedVersion: 1, transactionId: "use-1"
  };
  const execution = executeActorCommand({ command, actorSystem: assignedSystem, authority, abilityRecord, idFactory: ids() });
  assert.equal(execution.ok, true);
  assert.equal(execution.update["system.resources"].pen.value, 8);
  assert.equal(execution.update["system.resources"].pv.value, 8);
  const replaySystem = { ...assignedSystem, actionLog: execution.update["system.actionLog"], progression: execution.update["system.progression"] };
  assert.equal(executeActorCommand({ command: { ...command, expectedVersion: 2 }, actorSystem: replaySystem, authority, abilityRecord, idFactory: ids() }).reason, "duplicate");
});

test("concessão Alfa autoritativa é idempotente por versão e transação", () => {
  const command = { type: "alpha.grant", actorId: "a1", expectedVersion: 0, transactionId: "alpha-1" };
  const first = executeActorCommand({ command, actorSystem: actorSystem(), authority, idFactory: ids() });
  assert.equal(first.ok, true);
  assert.equal(first.update["system.progression"].wallets.pt.received, 4);
  const staleSystem = { ...actorSystem(), progression: first.update["system.progression"] };
  assert.equal(executeActorCommand({ command: { ...command, transactionId: "alpha-2" }, actorSystem: staleSystem, authority, idFactory: ids() }).reason, "stale-state");
});

test("compra e estorno de nó usam custo histórico e bloqueiam dependentes", () => {
  const buy = executeActorCommand({
    command: { type: "node.acquire", actorId: "a1", nodeId: "camp", expectedVersion: 0, transactionId: "buy" },
    actorSystem: actorSystem(), authority, tree, idFactory: ids()
  });
  assert.equal(buy.ok, true);
  const boughtSystem = { ...actorSystem(), progression: buy.update["system.progression"] };
  const undo = executeActorCommand({
    command: { type: "node.reverse", actorId: "a1", nodeId: "camp", expectedVersion: 1, transactionId: "undo" },
    actorSystem: boughtSystem, authority, tree, idFactory: ids()
  });
  assert.equal(undo.ok, true);
  assert.equal(undo.refunded, 2);
  assert.equal(undo.update["system.progression"].wallets.psv.spent, 0);

  const withDependent = structuredClone(boughtSystem);
  withDependent.progression.acquiredNodes.push("shelter");
  assert.equal(executeActorCommand({
    command: { type: "node.reverse", actorId: "a1", nodeId: "camp", expectedVersion: 1, transactionId: "blocked" },
    actorSystem: withDependent, authority, tree, idFactory: ids()
  }).reason, "dependent-node");
});
