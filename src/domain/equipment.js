function numeric(value, label) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) throw new TypeError(`${label} deve ser numérico.`);
  return parsed;
}

export function validateIntegrity({ durability, integrity, originalIntegrity }) {
  const d = numeric(durability, "Durabilidade");
  const i = numeric(integrity, "Integridade");
  const o = numeric(originalIntegrity, "Integridade original");
  return { valid: d >= 0 && d <= i && i <= o, durability: d, integrity: i, originalIntegrity: o };
}

export function applyWear(item, amount) {
  const validation = validateIntegrity(item);
  if (!validation.valid) throw new RangeError("Item viola D ≤ I ≤ O.");
  const wear = Math.max(0, numeric(amount, "Desgaste"));
  const durability = Math.max(0, validation.durability - wear);
  return { ...validation, durability, wear, broken: durability === 0 };
}

export function repairItem(item, amount, { restoreIntegrity = false } = {}) {
  const validation = validateIntegrity(item);
  if (!validation.valid) throw new RangeError("Item viola D ≤ I ≤ O.");
  const repair = Math.max(0, numeric(amount, "Reparo"));
  if (restoreIntegrity) {
    const integrity = Math.min(validation.originalIntegrity, validation.integrity + repair);
    return { ...validation, integrity, durability: Math.min(integrity, validation.durability + repair), restored: true };
  }
  return { ...validation, durability: Math.min(validation.integrity, validation.durability + repair), restored: false };
}
