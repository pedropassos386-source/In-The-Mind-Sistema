import { applyWear, repairItem, validateIntegrity } from "./equipment.js";

function quantity(value) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 0) throw new RangeError("Quantidade deve ser inteira e não negativa.");
  return parsed;
}

function assertFresh(state, expectedVersion) {
  const actualVersion = Number(state?.version ?? 0);
  return Number(expectedVersion) === actualVersion ? null : { ok: false, reason: "stale-state", actualVersion };
}

function seen(state, transactionId) {
  return (state?.history ?? []).some((entry) => entry.transactionId === transactionId);
}

export function validateInventoryItem(item) {
  const errors = [];
  try { quantity(item?.quantity ?? 0); } catch (error) { errors.push(error.message); }
  if (!Number.isFinite(Number(item?.weight)) || Number(item.weight) < 0) errors.push("Peso deve ser finito e não negativo.");
  if (item?.durability) {
    try {
      if (!validateIntegrity(item.durability).valid) errors.push("Item viola D ≤ I ≤ O.");
    } catch (error) { errors.push(error.message); }
  }
  return { valid: errors.length === 0, errors };
}

export function executeInventoryCommand({ state, command, expectedVersion, transactionId, createdBy, now = Date.now() }) {
  const stale = assertFresh(state, expectedVersion);
  if (stale) return stale;
  if (seen(state, transactionId)) return { ok: false, reason: "duplicate" };
  const items = structuredClone(state.items ?? []);
  const item = items.find(({ id }) => id === command.itemId);
  if (!item) return { ok: false, reason: "item-not-found" };
  const validation = validateInventoryItem(item);
  if (!validation.valid) return { ok: false, reason: "invalid-item", errors: validation.errors };
  const entry = { transactionId, itemId: item.id, type: command.type, createdBy, at: now };

  if (command.type === "item.equip") item.equipped = true;
  else if (command.type === "item.unequip") item.equipped = false;
  else if (command.type === "item.consume") {
    const amount = quantity(command.amount);
    if (amount < 1) return { ok: false, reason: "invalid-amount" };
    if (item.quantity < amount) return { ok: false, reason: "insufficient-quantity" };
    item.quantity -= amount;
    entry.amount = amount;
  } else if (command.type === "item.wear") {
    if (!item.durability) return { ok: false, reason: "durability-not-supported" };
    item.durability = applyWear(item.durability, command.amount);
    entry.amount = Number(command.amount);
  } else if (command.type === "item.repair") {
    if (!item.durability) return { ok: false, reason: "durability-not-supported" };
    item.durability = repairItem(item.durability, command.amount, { restoreIntegrity: Boolean(command.restoreIntegrity) });
    entry.amount = Number(command.amount);
    entry.restoreIntegrity = Boolean(command.restoreIntegrity);
  } else return { ok: false, reason: "unsupported-command" };

  return {
    ok: true,
    state: { version: Number(state.version ?? 0) + 1, items, history: [...(state.history ?? []), entry] }
  };
}

export function planItemTransfer({ source, target, itemId, amount, transactionId }) {
  const count = quantity(amount);
  if (count < 1) return { ok: false, reason: "invalid-amount" };
  const item = (source.items ?? []).find(({ id }) => id === itemId);
  if (!item || Number(item.quantity) < count) return { ok: false, reason: "insufficient-quantity" };
  const sourceAfter = structuredClone(source);
  sourceAfter.items.find(({ id }) => id === itemId).quantity -= count;
  const targetAfter = structuredClone(target);
  const existing = targetAfter.items.find(({ definitionId }) => definitionId && definitionId === item.definitionId);
  if (existing) existing.quantity += count;
  else targetAfter.items.push({ ...structuredClone(item), id: `${item.id}:${transactionId}`, quantity: count, equipped: false });
  return { ok: true, transactionId, count, source: { before: source, after: sourceAfter }, target: { before: target, after: targetAfter }, atomicity: "coordinated-non-atomic" };
}
