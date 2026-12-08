function strings(values, label, errors) {
  if (!Array.isArray(values)) errors.push(`${label} deve ser uma lista.`);
  else if (values.some((value) => typeof value !== "string" && typeof value !== "object")) errors.push(`${label} contém valor inválido.`);
}

export function validateClassDefinition(definition) {
  const errors = [];
  if (!definition?.id || !definition?.name) errors.push("Classe exige id e nome.");
  if (definition?.status === "official") errors.push("Editor não pode homologar classe como oficial.");
  if (definition?.enabled !== false) errors.push("Classe demonstrativa deve permanecer desativada.");
  for (const [field, label] of [["requirements", "Requisitos"], ["resources", "Recursos"], ["proficiencies", "Proficiências"], ["levelProgression", "Progressão"], ["subclasses", "Subclasses"], ["treeRefs", "Árvores"], ["abilityRefs", "Habilidades"], ["grants", "Concessões"]]) {
    strings(definition?.[field] ?? [], label, errors);
  }
  return { valid: errors.length === 0, errors };
}

export function validateRaceDefinition(definition) {
  const errors = [];
  if (!definition?.id || !definition?.name) errors.push("Raça exige id e nome.");
  if (definition?.status === "official") errors.push("Editor não pode homologar raça como oficial.");
  if (definition?.enabled !== false) errors.push("Raça demonstrativa deve permanecer desativada.");
  for (const [field, label] of [["lineages", "Linhagens"], ["modifiers", "Modificadores"], ["proficiencies", "Proficiências"], ["resistances", "Resistências"], ["abilityRefs", "Habilidades"], ["limitations", "Limitações"], ["treeRefs", "Árvores"]]) {
    strings(definition?.[field] ?? [], label, errors);
  }
  return { valid: errors.length === 0, errors };
}

export function listField(value) {
  return String(value ?? "").split(",").map((entry) => entry.trim()).filter(Boolean);
}

export function updateArchetypeFromFields(definition, fields, type) {
  const next = structuredClone(definition);
  next.name = String(fields.name ?? next.name ?? "").trim();
  next.description = String(fields.description ?? next.description ?? "");
  next.art = String(fields.art ?? next.art ?? "");
  next.status = "playtest";
  next.enabled = false;
  if (type === "class") {
    for (const field of ["requirements", "resources", "proficiencies", "subclasses", "treeRefs", "abilityRefs"]) next[field] = listField(fields[field]);
  } else if (type === "race") {
    for (const field of ["lineages", "modifiers", "proficiencies", "resistances", "abilityRefs", "limitations", "treeRefs"]) next[field] = listField(fields[field]);
  } else throw new RangeError("Tipo de arquétipo inválido.");
  return next;
}
