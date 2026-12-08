import { canAcquireNode } from "./prerequisites.js";

export function acquireNode({ node, nodes, progression, level, attributes, gmApproved = false, transaction }) {
  const current = progression ?? { wallets: {}, ledger: [], acquiredNodes: [] };
  const eligibility = canAcquireNode(node, {
    nodes,
    acquiredNodes: current.acquiredNodes ?? [],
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
    sourceId: node.id,
    contentVersion: node.version ?? 1
  });
  return {
    ok: true,
    reason: null,
    eligibility,
    progression: {
      ...current,
      wallets: { ...current.wallets, [walletId]: { ...wallet, spent: Number(wallet.spent ?? 0) + cost } },
      ledger,
      acquiredNodes: [...(current.acquiredNodes ?? []), node.id]
    }
  };
}
