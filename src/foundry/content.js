import { SYSTEM_ID } from "../domain/catalog.js";
import {
  contentKey, createContentDraft, duplicateContent, importContentRecord,
  publishContentSnapshot, reviseContentDraft, validateContentCatalog, validateContentRecord
} from "../domain/content.js";

function contentItems() {
  return [...(globalThis.game.items ?? [])].filter((item) => item.type === "contentDefinition" && item.system?.payload?.schemaVersion === 1);
}

export function worldContentCatalog({ status = null, contentType = null } = {}) {
  return contentItems()
    .map((item) => ({ item, record: structuredClone(item.system.payload) }))
    .filter(({ record }) => (!status || record.status === status) && (!contentType || record.contentType === contentType));
}

export function resolvePublishedContent({ definitionId, definitionVersion, contentType = null }) {
  return worldContentCatalog({ status: "published", contentType }).find(({ record }) =>
    record.definitionId === definitionId && record.definitionVersion === definitionVersion) ?? null;
}

function ownershipFor(record) {
  return { default: record.visibility === "public" ? 2 : 0 };
}

async function createContentItem(record) {
  const item = await globalThis.Item.create({
    name: record.name,
    type: "contentDefinition",
    ownership: ownershipFor(record),
    system: {
      status: record.status,
      sourceRule: record.profile,
      description: record.definition?.description ?? "",
      definitionId: record.definitionId,
      definitionVersion: record.definitionVersion,
      contentType: record.contentType,
      payload: structuredClone(record)
    }
  }, { itmContentPublish: true });
  return { item, record };
}

export async function createWorldContentDraft({ definition, metadata }) {
  if (!globalThis.game.user.isGM) return { ok: false, reason: "gm-required" };
  try {
    const record = createContentDraft({ ...metadata, definition, createdBy: globalThis.game.user.id });
    const created = await createContentItem(record);
    return { ok: true, ...created };
  } catch (error) {
    return { ok: false, reason: "invalid-draft", errors: [error.message] };
  }
}

export async function saveWorldContentDraft(itemId, definition) {
  if (!globalThis.game.user.isGM) return { ok: false, reason: "gm-required" };
  const item = globalThis.game.items.get(itemId);
  const record = item?.system?.payload;
  if (!record || record.status !== "draft") return { ok: false, reason: "draft-not-found" };
  try {
    const revised = reviseContentDraft(record, { definition, editedBy: globalThis.game.user.id, now: Date.now() });
    await item.update({
      name: revised.name,
      "system.payload": revised,
      "system.description": revised.definition?.description ?? ""
    }, { itmContentPublish: true });
    return { ok: true, item, record: revised };
  } catch (error) {
    return { ok: false, reason: "invalid-draft", errors: [error.message] };
  }
}

export async function publishWorldContentDraft(itemId) {
  if (!globalThis.game.user.isGM) return { ok: false, reason: "gm-required" };
  const item = globalThis.game.items.get(itemId);
  const record = item?.system?.payload;
  if (!record || record.status !== "draft") return { ok: false, reason: "draft-not-found" };
  try {
    const catalog = worldContentCatalog({ status: "published" }).map(({ record: candidate }) => candidate);
    const published = publishContentSnapshot(record, { publishedBy: globalThis.game.user.id, now: Date.now(), catalog });
    const validation = validateContentCatalog([...catalog, published]);
    if (!validation.valid) return { ok: false, reason: "invalid-catalog", errors: validation.errors };
    const created = await createContentItem(published);
    return { ok: true, ...created };
  } catch (error) {
    return { ok: false, reason: "publish-failed", errors: [error.message] };
  }
}

export async function duplicateWorldContent(itemId, definitionVersion) {
  if (!globalThis.game.user.isGM) return { ok: false, reason: "gm-required" };
  const source = globalThis.game.items.get(itemId)?.system?.payload;
  if (!source) return { ok: false, reason: "content-not-found" };
  try {
    const draft = duplicateContent(source, { definitionVersion, createdBy: globalThis.game.user.id });
    const created = await createContentItem(draft);
    return { ok: true, ...created };
  } catch (error) {
    return { ok: false, reason: "duplicate-failed", errors: [error.message] };
  }
}

export async function importWorldContent(text) {
  if (!globalThis.game.user.isGM) return { ok: false, reason: "gm-required" };
  try {
    const imported = importContentRecord(text);
    const record = imported.status === "published"
      ? duplicateContent(imported, { definitionVersion: imported.definitionVersion, createdBy: globalThis.game.user.id })
      : imported;
    const validation = validateContentRecord(record);
    if (!validation.valid) throw new TypeError(validation.errors.join(" "));
    const created = await createContentItem(record);
    return { ok: true, ...created };
  } catch (error) {
    return { ok: false, reason: "import-failed", errors: [error.message] };
  }
}

export function actorAssignedContent(actor, contentType) {
  const references = actor.system?.contentAssignments ?? [];
  return references.flatMap((reference) => {
    const resolved = resolvePublishedContent(reference);
    if (!resolved || resolved.record.contentType !== contentType) return [];
    return [{ reference, ...resolved }];
  });
}

export function projectContentForUser(record, { isGM = false } = {}) {
  if (isGM || record.visibility === "public") return structuredClone(record);
  return {
    schemaVersion: record.schemaVersion,
    contentType: record.contentType,
    status: record.status,
    visibility: record.visibility,
    hidden: true,
    label: "Conteúdo não revelado"
  };
}

export function contentReferenceLabel(reference) {
  return contentKey({ definitionId: reference.definitionId, definitionVersion: reference.definitionVersion });
}

export async function archiveWorldContent(record) {
  if (!globalThis.game.user.isGM) return { ok: false, reason: "gm-required" };
  const key = contentKey(record);
  const current = JSON.parse(globalThis.game.settings.get(SYSTEM_ID, "studioArchivedKeys") || "[]");
  if (!current.includes(key)) current.push(key);
  await globalThis.game.settings.set(SYSTEM_ID, "studioArchivedKeys", JSON.stringify(current));
  return { ok: true, key };
}

export function archivedContentKeys() {
  try {
    return new Set(JSON.parse(globalThis.game.settings.get(SYSTEM_ID, "studioArchivedKeys") || "[]"));
  } catch (_error) {
    return new Set();
  }
}

export { SYSTEM_ID };
