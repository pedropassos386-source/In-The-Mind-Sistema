import { canAcquireNode } from "./prerequisites.js";

export function acquireNode({ node, nodes, progression, level, attributes, gmApproved = false, expectedVersion, transaction }) {
  const current = progression ?? { wallets: {}, ledger: [], acquiredNodes: [] };
  if ((current.ledger ?? []).some((entry) => entry.transactionId === transaction?.transactionId)) {
    return { ok: false, reason: "duplicate", progression: current };
  }
  const actualVersion = Number(current.version ?? 0);
  if (expectedVersion !== undefined && Number(expectedVersion) !== actualVersion) {
    return { ok: false, reason: "stale-state", expectedVersion, actualVersion, progression: current };
  }
  const namespace = node.namespace ?? "";
  const storageId = node.storageId ?? node.id;
  const localAcquired = namespace
    ? (current.acquiredNodes ?? []).filter((id) => id.startsWith(namespace)).map((id) => id.slice(namespace.length))
    : (current.acquiredNodes ?? []);
  const eligibility = canAcquireNode(node, {
    nodes,
    acquiredNodes: localAcquired,
    level,
    attributes,
    gmApproved
  });
  if (!eligibility.ok) return { ok: false, reason: "requirements", eligibility, progression: current };
  const walletId = node.wallet ?? "psv";
  const wallet = current.wallets?.[walletId];
  if (!wallet) return { ok: false, reason: "missing-wallet", eligibility, progression: current };
  const cost = Math.max(0, Number(node.cost ?? 0));
  const available = Number(wallet.received ?? 0) - Number(wallet.spent ?? 0);
  if (available < cost) return { ok: false, reason: "insufficient-funds", eligibility, progression: current };
  if (!transaction?.entryId || !transaction?.transactionId) throw new TypeError("Compra exige IDs de lançamento e transação.");
  const ledger = [...(current.ledger ?? [])];
  if (cost > 0) ledger.push({
    ...transaction,
    wallet: walletId,
    delta: -cost,
    reason: `Compra de nó: ${node.title ?? node.id}`,
    sourceId: storageId,
    contentVersion: node.version ?? 1
  });
  return {
    ok: true,
    reason: null,
    eligibility,
    progression: {
      ...current,
      version: actualVersion + 1,
      wallets: { ...current.wallets, [walletId]: { ...wallet, spent: Number(wallet.spent ?? 0) + cost } },
      ledger,
      acquiredNodes: [...(current.acquiredNodes ?? []), storageId]
    }
  };
}

function referencesNode(prerequisite, nodeId) {
  if (!prerequisite) return false;
  if (prerequisite.node === nodeId) return true;
  if (Array.isArray(prerequisite.all)) return prerequisite.all.some((child) => referencesNode(child, nodeId));
  if (Array.isArray(prerequisite.any)) return prerequisite.any.some((child) => referencesNode(child, nodeId));
  if (Array.isArray(prerequisite.nOf?.requirements)) return prerequisite.nOf.requirements.some((child) => referencesNode(child, nodeId));
  return false;
}

export function reverseNodeAcquisition({ node, nodes, progression, expectedVersion, transaction }) {
  const actualVersion = Number(progression?.version ?? 0);
  if (Number(expectedVersion) !== actualVersion) {
    return { ok: false, reason: "stale-state", expectedVersion, actualVersion, progression };
  }
  if ((progression.ledger ?? []).some((entry) => entry.transactionId === transaction?.transactionId)) {
    return { ok: false, reason: "duplicate", progression };
  }
  const storageId = node.storageId ?? node.id;
  if (!(progression.acquiredNodes ?? []).includes(storageId)) return { ok: false, reason: "not-acquired", progression };
  const dependent = (nodes ?? []).find((candidate) =>
    candidate.id !== node.id && (progression.acquiredNodes ?? []).includes(candidate.storageId ?? candidate.id) && referencesNode(candidate.prerequisite, node.id));
  if (dependent) return { ok: false, reason: "dependent-node", dependentId: dependent.id, progression };
  const reversals = new Set((progression.ledger ?? []).map(({ reversalOf }) => reversalOf).filter(Boolean));
  const original = [...(progression.ledger ?? [])].reverse().find((entry) =>
    entry.sourceId === storageId && entry.delta < 0 && !reversals.has(entry.entryId));
  const refund = original ? Math.abs(Number(original.delta)) : 0;
  const walletId = original?.wallet ?? node.wallet ?? "psv";
  const wallet = progression.wallets[walletId];
  const ledger = [...(progression.ledger ?? [])];
  if (original) ledger.push({
    ...transaction,
    wallet: walletId,
    delta: refund,
    reason: `Estorno: ${original.reason}`,
    sourceId: storageId,
    grantKey: `reversal:${original.entryId}`,
    reversalOf: original.entryId
  });
  return {
    ok: true,
    reason: null,
    refunded: refund,
    progression: {
      ...progression,
      version: actualVersion + 1,
      wallets: {
        ...progression.wallets,
        [walletId]: { ...wallet, spent: Math.max(0, Number(wallet?.spent ?? 0) - refund) }
      },
      ledger,
      acquiredNodes: progression.acquiredNodes.filter((id) => id !== storageId)
    }
  };
}
