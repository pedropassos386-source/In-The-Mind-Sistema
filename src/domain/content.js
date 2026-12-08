const CONTENT_TYPES = Object.freeze([
  "ability", "tree", "class", "subclass", "race", "lineage", "equipment",
  "spell", "recipe", "condition", "eventTable"
]);
const STATUSES = new Set(["draft", "published", "archived"]);
const PROFILES = new Set(["official", "alpha", "sandbox"]);
const VISIBILITIES = new Set(["public", "owner", "gm"]);
const ID_PATTERN = /^[a-z0-9]+(?:[._-][a-z0-9]+)*$/u;
const VERSION_PATTERN = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?$/u;

function copy(value) {
  return structuredClone(value);
}

function safeAsset(path) {
  const value = String(path ?? "");
  return !value || (!value.includes("..") && /^(?:systems\/in-the-mind|worlds\/[A-Za-z0-9_.-]+)\/[A-Za-z0-9_./ -]+$/u.test(value));
}

function containsExecutableCode(value) {
  if (typeof value === "string") return /\b(?:eval|Function|import|globalThis|window|document)\s*(?:\(|\.)/u.test(value);
  if (Array.isArray(value)) return value.some(containsExecutableCode);
  if (value && typeof value === "object") return Object.values(value).some(containsExecutableCode);
  return typeof value === "function";
}

export function contentKey(record) {
  return `${record.definitionId}@${record.definitionVersion}`;
}

export function validateContentRecord(record, { catalog = [] } = {}) {
  const errors = [];
  if (Number(record?.schemaVersion) !== 1) errors.push("schemaVersion de conteúdo deve ser 1.");
  if (!ID_PATTERN.test(String(record?.definitionId ?? ""))) errors.push("definitionId estável inválido.");
  if (!VERSION_PATTERN.test(String(record?.definitionVersion ?? ""))) errors.push("definitionVersion deve usar SemVer.");
  if (!CONTENT_TYPES.includes(record?.contentType)) errors.push(`Tipo de conteúdo inválido: ${record?.contentType}.`);
  if (!STATUSES.has(record?.status)) errors.push(`Status inválido: ${record?.status}.`);
  if (!PROFILES.has(record?.profile)) errors.push(`Perfil inválido: ${record?.profile}.`);
  if (!VISIBILITIES.has(record?.visibility)) errors.push(`Visibilidade inválida: ${record?.visibility}.`);
  if (!String(record?.name ?? "").trim()) errors.push("Conteúdo exige nome.");
  if (!String(record?.authorship?.createdBy ?? "").trim()) errors.push("Conteúdo exige autoria.");
  if (!String(record?.origin?.kind ?? "").trim()) errors.push("Conteúdo exige origem.");
  if (!Number.isFinite(Number(record?.createdAt))) errors.push("Conteúdo exige data de criação numérica.");
  if (record?.status === "published" && !Number.isFinite(Number(record?.publishedAt))) errors.push("Snapshot publicado exige publishedAt.");
  if (record?.definition === undefined) errors.push("Conteúdo exige definição declarativa.");
  if (containsExecutableCode(record?.definition)) errors.push("Conteúdo não pode conter código executável.");
  if ((record?.assets ?? []).some((asset) => !safeAsset(asset.path ?? asset))) errors.push("Asset deve usar caminho local seguro.");
  const known = new Set(catalog.map(contentKey));
  for (const dependency of record?.dependencies ?? []) {
    if (!ID_PATTERN.test(String(dependency?.id ?? "")) || !VERSION_PATTERN.test(String(dependency?.version ?? ""))) {
      errors.push("Dependência exige id e versão válidos.");
    } else if (catalog.length > 0 && !known.has(`${dependency.id}@${dependency.version}`)) {
      errors.push(`Dependência ausente: ${dependency.id}@${dependency.version}.`);
    }
  }
  return { valid: errors.length === 0, errors };
}

export function createContentDraft({ definition, contentType, definitionId, definitionVersion = "0.1.0", name, profile = "sandbox", visibility = "gm", dependencies = [], assets = [], createdBy, origin = { kind: "itm-studio" }, now = Date.now() }) {
  const record = {
    schemaVersion: 1,
    definitionId,
    definitionVersion,
    contentType,
    status: "draft",
    profile,
    visibility,
    name,
    dependencies: copy(dependencies),
    assets: copy(assets),
    authorship: { createdBy, lastEditedBy: createdBy },
    origin: copy(origin),
    createdAt: now,
    updatedAt: now,
    publishedAt: null,
    history: [{ action: "created", at: now, by: createdBy }],
    definition: copy(definition)
  };
  const validation = validateContentRecord(record);
  if (!validation.valid) throw new TypeError(validation.errors.join(" "));
  return record;
}

export function reviseContentDraft(record, { definition, editedBy, now = Date.now() }) {
  if (record.status !== "draft") throw new RangeError("Snapshots publicados são imutáveis; duplique para revisar.");
  const revised = {
    ...copy(record),
    definition: copy(definition),
    updatedAt: now,
    authorship: { ...record.authorship, lastEditedBy: editedBy },
    history: [...(record.history ?? []), { action: "revised", at: now, by: editedBy }]
  };
  const validation = validateContentRecord(revised);
  if (!validation.valid) throw new TypeError(validation.errors.join(" "));
  return revised;
}

export function publishContentSnapshot(record, { publishedBy, now = Date.now(), catalog = [] } = {}) {
  if (record.status !== "draft") throw new RangeError("Somente rascunhos podem ser publicados.");
  if (catalog.some((candidate) => contentKey(candidate) === contentKey(record) && candidate.status === "published")) {
    throw new RangeError("Esta versão já foi publicada.");
  }
  const published = {
    ...copy(record),
    status: "published",
    publishedAt: now,
    updatedAt: now,
    authorship: { ...record.authorship, publishedBy },
    history: [...(record.history ?? []), { action: "published", at: now, by: publishedBy }]
  };
  const validation = validateContentRecord(published, { catalog });
  if (!validation.valid) throw new TypeError(validation.errors.join(" "));
  return Object.freeze(published);
}

export function duplicateContent(record, { definitionVersion, createdBy, now = Date.now() }) {
  if (!VERSION_PATTERN.test(String(definitionVersion ?? ""))) throw new RangeError("Nova revisão exige SemVer válido.");
  return createContentDraft({
    definition: record.definition,
    contentType: record.contentType,
    definitionId: record.definitionId,
    definitionVersion,
    name: record.name,
    profile: record.profile,
    visibility: record.visibility,
    dependencies: record.dependencies,
    assets: record.assets,
    createdBy,
    origin: { kind: "revision", source: contentKey(record) },
    now
  });
}

export function validateContentCatalog(records) {
  const errors = [];
  const keys = records.map(contentKey);
  if (new Set(keys).size !== keys.length) errors.push("Catálogo contém id/versão duplicado.");
  for (const record of records) errors.push(...validateContentRecord(record, { catalog: records }).errors.map((error) => `${contentKey(record)}: ${error}`));
  const adjacency = new Map(records.map((record) => [contentKey(record), (record.dependencies ?? []).map((dependency) => `${dependency.id}@${dependency.version}`)]));
  const visiting = new Set();
  const visited = new Set();
  function visit(key) {
    if (visiting.has(key)) return true;
    if (visited.has(key)) return false;
    visiting.add(key);
    for (const dependency of adjacency.get(key) ?? []) if (adjacency.has(dependency) && visit(dependency)) return true;
    visiting.delete(key);
    visited.add(key);
    return false;
  }
  if ([...adjacency.keys()].some(visit)) errors.push("Ciclo entre conteúdos detectado.");
  return { valid: errors.length === 0, errors };
}

export function assignContentSnapshot(assignments = [], record, { assignmentId, assignedBy, now = Date.now() }) {
  if (record.status !== "published") return { ok: false, reason: "not-published", assignments };
  if (!assignmentId) throw new TypeError("Atribuição exige assignmentId.");
  if (assignments.some((assignment) => assignment.assignmentId === assignmentId)) return { ok: false, reason: "duplicate", assignments };
  const reference = {
    assignmentId,
    contentType: record.contentType,
    definitionId: record.definitionId,
    definitionVersion: record.definitionVersion,
    assignedBy,
    assignedAt: now
  };
  return { ok: true, reference, assignments: [...assignments, reference] };
}

export function exportContentRecord(record) {
  const validation = validateContentRecord(record);
  if (!validation.valid) throw new TypeError(validation.errors.join(" "));
  return JSON.stringify(record, null, 2);
}

export function importContentRecord(text) {
  const record = JSON.parse(String(text));
  const validation = validateContentRecord(record);
  if (!validation.valid) throw new TypeError(validation.errors.join(" "));
  return copy(record);
}

export { CONTENT_TYPES };
