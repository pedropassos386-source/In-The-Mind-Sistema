export const WALLETS = Object.freeze(["pt", "psv", "pcl", "prc", "pch"]);

function integer(value, label, minimum = 0) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < minimum) {
    throw new RangeError(`${label} deve ser inteiro e no mínimo ${minimum}.`);
  }
  return parsed;
}

export function alphaWalletsAtLevel(level) {
  const current = integer(level, "Nível", 1);
  return {
    pt: 4 + (current - 1) * 2,
    psv: 3 + (current - 1) + Math.floor(current / 5),
    pcl: 3 + (current - 1) * 2,
    prc: 2 + Math.floor(current / 2),
    pch: 0
  };
}

export function alphaAttributeCost(value) {
  const costs = new Map([[8, 0], [9, 1], [10, 2], [11, 3], [12, 4], [13, 5], [14, 7], [15, 9]]);
  const score = integer(value, "Atributo", 8);
  if (!costs.has(score)) throw new RangeError("Atributo Alfa inicial deve estar entre 8 e 15.");
  return costs.get(score);
}

export function validateAlphaAttributes(attributes, budget = 27) {
  const ids = ["for", "des", "con", "int", "sab", "car"];
  const entries = ids.map((id) => [id, alphaAttributeCost(attributes?.[id])]);
  const spent = entries.reduce((sum, [, cost]) => sum + cost, 0);
  return { valid: spent <= budget, spent, remaining: budget - spent, costs: Object.fromEntries(entries) };
}

export function walletBalance(ledger, wallet) {
  if (!WALLETS.includes(wallet)) throw new RangeError(`Carteira desconhecida: ${wallet}`);
  return (ledger ?? []).reduce((sum, entry) => sum + (entry.wallet === wallet ? Number(entry.delta) : 0), 0);
}

export function appendLedgerEntry(ledger, entry) {
  if (!entry?.entryId || !entry?.transactionId || !entry?.reason) {
    throw new TypeError("Lançamento exige entryId, transactionId e reason.");
  }
  if (!WALLETS.includes(entry.wallet)) throw new RangeError(`Carteira desconhecida: ${entry.wallet}`);
  if (!Number.isFinite(Number(entry.delta)) || Number(entry.delta) === 0) {
    throw new RangeError("Lançamento exige delta numérico diferente de zero.");
  }
  const current = ledger ?? [];
  if (current.some(({ entryId }) => entryId === entry.entryId)) return { ledger: current, added: false };
  if (entry.grantKey && current.some(({ grantKey }) => grantKey === entry.grantKey)) {
    return { ledger: current, added: false };
  }
  const normalized = Object.freeze({ ...entry, delta: Number(entry.delta) });
  return { ledger: Object.freeze([...current, normalized]), added: true };
}

export function spendWallet(ledger, { wallet, amount, ...metadata }) {
  const cost = integer(amount, "Custo", 1);
  const before = walletBalance(ledger, wallet);
  if (before < cost) return { ok: false, reason: "insufficient-funds", before, after: before, ledger };
  const result = appendLedgerEntry(ledger, { ...metadata, wallet, delta: -cost });
  return { ok: result.added, reason: result.added ? null : "duplicate", before, after: before - cost, ledger: result.ledger };
}

export function reverseLedgerEntry(ledger, { entryId, transactionId, createdBy, realTimestamp }) {
  const original = (ledger ?? []).find((entry) => entry.entryId === entryId);
  if (!original) throw new RangeError("Lançamento original não encontrado.");
  if ((ledger ?? []).some(({ reversalOf }) => reversalOf === entryId)) {
    return { ledger, added: false };
  }
  return appendLedgerEntry(ledger, {
    entryId: `${entryId}:reversal`,
    transactionId,
    wallet: original.wallet,
    delta: -original.delta,
    reason: `Estorno: ${original.reason}`,
    sourceId: original.sourceId,
    reversalOf: entryId,
    createdBy,
    realTimestamp
  });
}
