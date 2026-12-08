import { SYSTEM_ID } from "../domain/catalog.js";
import { validateGraph, validateStudioDefinition } from "../domain/studio.js";
import { executeAbility } from "../engine/ability.js";
import {
  addTreeNode, connectTreeNodes, decorateTreeForCanvas, deterministicJson, duplicateTreeNode,
  moveTreeNode, removeTreeNode, reorderStep, setTreeBackground, updateAbilityFromFields, updateTreeNode
} from "./editor.js";
import {
  archiveWorldContent, archivedContentKeys, createWorldContentDraft, duplicateWorldContent,
  importWorldContent, publishWorldContentDraft, saveWorldContentDraft, worldContentCatalog
} from "../foundry/content.js";
import { exportContentRecord } from "../domain/content.js";
import { requestAuthoritativeCommand } from "../foundry/authority.js";
import {
  updateArchetypeFromFields, validateClassDefinition, validateRaceDefinition
} from "../domain/archetypes.js";
import { validateEventTable } from "../domain/events.js";

const FormApplicationBase = globalThis.foundry?.appv1?.api?.FormApplication ?? globalThis.FormApplication;

export class ITMStudioApp extends FormApplicationBase {
  static get defaultOptions() {
    return globalThis.foundry.utils.mergeObject(super.defaultOptions, {
      id: "itm-studio",
      title: "ITM Studio — Alfa",
      template: `systems/${SYSTEM_ID}/templates/studio/studio.hbs`,
      width: 760,
      height: 800,
      resizable: true,
      closeOnSubmit: false,
      submitOnChange: false
    });
  }

  async getData() {
    const [sandbox, tree, demoAbility, presets] = await Promise.all(
      ["sandbox.json", "survival-tree.json", "demo-ability.json", "presets.json"].map(async (file) => {
        const response = await fetch(`systems/${SYSTEM_ID}/data/studio/${file}`);
        return response.json();
      })
    );
    const storedDraft = globalThis.game.settings.get(SYSTEM_ID, "studioDraft");
    const storedTree = globalThis.game.settings.get(SYSTEM_ID, "studioTreeDraft");
    const selectedAbilityId = globalThis.game.settings.get(SYSTEM_ID, "studioSelectedAbility");
    const selectedTreeId = globalThis.game.settings.get(SYSTEM_ID, "studioSelectedTree");
    const selectedClassId = globalThis.game.settings.get(SYSTEM_ID, "studioSelectedClass");
    const selectedRaceId = globalThis.game.settings.get(SYSTEM_ID, "studioSelectedRace");
    const selectedEventTableId = globalThis.game.settings.get(SYSTEM_ID, "studioSelectedEventTable");
    const catalogEntries = worldContentCatalog();
    const selectedAbility = catalogEntries.find(({ item }) => item.id === selectedAbilityId && item.system.payload.contentType === "ability");
    const selectedTree = catalogEntries.find(({ item }) => item.id === selectedTreeId && item.system.payload.contentType === "tree");
    const selectedClass = catalogEntries.find(({ item }) => item.id === selectedClassId && item.system.payload.contentType === "class");
    const selectedRace = catalogEntries.find(({ item }) => item.id === selectedRaceId && item.system.payload.contentType === "race");
    const selectedEventTable = catalogEntries.find(({ item }) => item.id === selectedEventTableId && item.system.payload.contentType === "eventTable");
    this._abilityItemId = selectedAbility?.record.status === "draft" ? selectedAbility.item.id : null;
    this._treeItemId = selectedTree?.record.status === "draft" ? selectedTree.item.id : null;
    const draftText = selectedAbility
      ? JSON.stringify(selectedAbility.record.definition, null, 2)
      : storedDraft || JSON.stringify(demoAbility, null, 2);
    const treeText = selectedTree
      ? JSON.stringify(selectedTree.record.definition, null, 2)
      : storedTree || JSON.stringify(tree, null, 2);
    let draft;
    let draftError = null;
    try { draft = JSON.parse(draftText); } catch (error) { draftError = error.message; }
    let treeDraft = tree;
    let treeError = null;
    try { treeDraft = JSON.parse(treeText); } catch (error) { treeError = error.message; }
    const definitionValidation = draft ? validateStudioDefinition(draft) : { valid: false, errors: [draftError] };
    const simulation = draft && definitionValidation.valid
      ? executeAbility(draft, { resources: { pen: { value: 2, max: 20 }, pv: { value: 4, max: 12 } }, conditions: [] }, { preview: true, references: { "actor.paCon": 2 } })
      : null;
    return {
      sandbox,
      tree: decorateTreeForCanvas(treeDraft),
      treeBackground: treeDraft.background ?? "",
      presets,
      draftText,
      treeText,
      draftError,
      treeError,
      ability: draft ?? {},
      abilityCost: draft?.costs?.[0] ?? { resource: "pen", amount: 0 },
      abilityTarget: draft?.target ?? { kind: "self", range: "self" },
      abilityDuration: draft?.duration ?? { unit: "instant", value: 0 },
      abilitySteps: (draft?.steps ?? []).map((step, index) => ({ ...step, index, json: JSON.stringify(step) })),
      definitionValidation,
      graphValidation: validateGraph(treeDraft),
      simulation,
      ruleProfile: globalThis.game.settings.get(SYSTEM_ID, "ruleProfile"),
      catalog: catalogEntries.map(({ item, record }) => ({
        itemId: item.id,
        name: record.name,
        contentType: record.contentType,
        status: record.status,
        definitionId: record.definitionId,
        definitionVersion: record.definitionVersion,
        archived: archivedContentKeys().has(`${record.definitionId}@${record.definitionVersion}`),
        editable: record.status === "draft" && ["ability", "tree", "class", "race", "eventTable"].includes(record.contentType),
        assignable: record.status === "published",
        selected: item.id === selectedAbilityId || item.id === selectedTreeId
      })),
      selectedAbilityId,
      selectedTreeId,
      selectedClassId,
      selectedRaceId,
      classDefinition: selectedClass?.record.definition ?? null,
      classFields: selectedClass ? Object.fromEntries(["requirements", "resources", "proficiencies", "subclasses", "treeRefs", "abilityRefs"].map((field) => [field, (selectedClass.record.definition[field] ?? []).join(", ")])) : {},
      raceDefinition: selectedRace?.record.definition ?? null,
      raceFields: selectedRace ? Object.fromEntries(["lineages", "modifiers", "proficiencies", "resistances", "abilityRefs", "limitations", "treeRefs"].map((field) => [field, (selectedRace.record.definition[field] ?? []).join(", ")])) : {}
      ,
      eventTableDefinition: selectedEventTable?.record.definition ?? null,
      eventTableEntries: selectedEventTable ? JSON.stringify(selectedEventTable.record.definition.entries ?? [], null, 2) : "[]"
    };
  }

  activateListeners(html) {
    super.activateListeners(html);
    html.find("[data-action='simulate']").on("click", (event) => this.#simulate(event));
    html.find("[data-action='publish']").on("click", (event) => this.#publish(event));
    html.find("[data-action='new-content']").on("click", (event) => this.#newContent(event));
    html.find("[data-action='select-content']").on("click", (event) => this.#selectContent(event));
    html.find("[data-action='duplicate-content']").on("click", (event) => this.#duplicateContent(event));
    html.find("[data-action='archive-content']").on("click", (event) => this.#archiveContent(event));
    html.find("[data-action='assign-content']").on("click", (event) => this.#assignContent(event));
    html.find("[data-action='export-content']").on("click", (event) => this.#exportContent(event));
    html.find("[data-action='import-content']").on("click", (event) => this.#importContent(event));
    html.find("[data-action='save-archetype']").on("click", (event) => this.#saveArchetype(event));
    html.find("[data-action='save-event-table']").on("click", (event) => this.#saveEventTable(event));
    html.find("[data-action='add-step']").on("click", (event) => this.#addStep(event));
    html.find("[data-action='move-step']").on("click", (event) => this.#moveStep(event));
    html.find("[data-action='remove-step']").on("click", (event) => this.#removeStep(event));
    html.find("[data-action='add-node']").on("click", (event) => this.#addNode(event));
    html.find("[data-action='duplicate-node']").on("click", (event) => this.#duplicateNode(event));
    html.find("[data-action='remove-node']").on("click", (event) => this.#removeNode(event));
    html.find("[data-action='undo-tree']").on("click", (event) => this.#undoTree(event));
    html.find("[data-action='redo-tree']").on("click", (event) => this.#redoTree(event));
    html.find("[data-action='pick-background']").on("click", (event) => this.#pickBackground(event));
    html.find("[data-action='connect-nodes']").on("click", (event) => this.#connectNodes(event));
    html.find("[data-action='fit-tree']").on("click", (event) => this.#fitTree(event));
    html.find("[data-action='update-background']").on("click", (event) => this.#updateBackground(event));
    html.find("[data-preset-search]").on("input", (event) => this.#filterPresets(event));
    html.find("[data-tree-node]").on("pointerdown", (event) => this.#startNodeDrag(event));
    html.find("[data-tree-node]").on("click", (event) => this.#selectNode(event));
    html.find("[data-action='update-node']").on("click", (event) => this.#updateNode(event));
    html.find("[data-tree-viewport]").on("wheel", (event) => this.#zoomTree(event));
    html.find("[data-tree-viewport]").on("pointerdown", (event) => this.#startPan(event));
    html.find("[data-tree-search]").on("input", (event) => this.#filterTree(event));
  }

  async _updateObject(_event, formData) {
    try {
      const advanced = String(formData.draft ?? "");
      const base = JSON.parse(advanced);
      const draft = updateAbilityFromFields(base, {
        id: formData["ability.id"], name: formData["ability.name"], description: formData["ability.description"],
        status: formData["ability.status"], trigger: formData["ability.trigger"], target: formData["ability.target"],
        range: formData["ability.range"], durationUnit: formData["ability.durationUnit"],
        durationValue: formData["ability.durationValue"], costResource: formData["ability.costResource"],
        costAmount: formData["ability.costAmount"]
      });
      const treeDraft = JSON.parse(String(formData.treeDraft ?? ""));
      const validation = validateStudioDefinition(draft);
      if (!validation.valid) throw new Error(validation.errors.join(" "));
      const graphValidation = validateGraph(treeDraft);
      if (!graphValidation.valid) throw new Error(graphValidation.errors.join(" "));
      await this.#persistAbility(draft);
      await this.#persistTree(treeDraft);
      globalThis.ui.notifications.info("Rascunho validado e salvo no mundo.");
      this.render();
    } catch (error) {
      globalThis.ui.notifications.error(`Rascunho não salvo: ${error.message}`);
    }
  }

  async #simulate(event) {
    event.preventDefault();
    await this.submit({ preventClose: true, preventRender: true });
    this.render();
  }

  async #publish(event) {
    event.preventDefault();
    if (!globalThis.game.user.isGM) return globalThis.ui.notifications.error("Somente o Mestre publica conteúdo.");
    await this.submit({ preventClose: true, preventRender: true });
    try {
      const contentType = event.currentTarget.dataset.contentType ?? "ability";
      const selectedSetting = contentType === "tree" ? "studioSelectedTree" : "studioSelectedAbility";
      const itemId = globalThis.game.settings.get(SYSTEM_ID, selectedSetting);
      if (!itemId) throw new Error("Salve o rascunho no catálogo antes de publicar.");
      const result = await publishWorldContentDraft(itemId);
      if (!result.ok) throw new Error([result.reason, ...(result.errors ?? [])].join(" "));
      globalThis.ui.notifications.info(`Snapshot ${result.record.definitionId}@${result.record.definitionVersion} publicado sem alterar o rascunho.`);
      this.render();
    } catch (error) {
      globalThis.ui.notifications.error(`Publicação recusada: ${error.message}`);
    }
  }

  #readAbility() {
    const base = JSON.parse(String(this.element.find("textarea[name='draft']").val()));
    const value = (name, fallback) => this.element.find(`[name='${name}']`).val() ?? fallback;
    return updateAbilityFromFields(base, {
      id: value("ability.id", base.id), name: value("ability.name", base.name),
      description: value("ability.description", base.description), status: value("ability.status", base.status),
      trigger: value("ability.trigger", base.activation?.type), target: value("ability.target", base.target?.kind),
      range: value("ability.range", base.target?.range), durationUnit: value("ability.durationUnit", base.duration?.unit),
      durationValue: value("ability.durationValue", base.duration?.value), costResource: value("ability.costResource", base.costs?.[0]?.resource),
      costAmount: value("ability.costAmount", base.costs?.[0]?.amount)
    });
  }

  #writeAbility(ability) {
    this.element.find("textarea[name='draft']").val(deterministicJson(ability));
  }

  #readTree() {
    return JSON.parse(String(this.element.find("textarea[name='treeDraft']").val()));
  }

  #writeTree(tree) {
    this.element.find("textarea[name='treeDraft']").val(deterministicJson(tree));
  }

  async #persistAbility(ability) {
    this.#writeAbility(ability);
    await globalThis.game.settings.set(SYSTEM_ID, "studioDraft", deterministicJson(ability));
    if (this._abilityItemId) {
      const saved = await saveWorldContentDraft(this._abilityItemId, ability);
      if (!saved.ok) throw new Error((saved.errors ?? [saved.reason]).join(" "));
      return;
    }
    const created = await createWorldContentDraft({
      definition: ability,
      metadata: {
        contentType: "ability",
        definitionId: ability.id,
        definitionVersion: Number.isInteger(ability.version) ? `0.${ability.version}.0` : String(ability.version ?? "0.1.0"),
        name: ability.name,
        profile: "sandbox",
        visibility: "gm"
      }
    });
    if (!created.ok) throw new Error((created.errors ?? [created.reason]).join(" "));
    this._abilityItemId = created.item.id;
    await globalThis.game.settings.set(SYSTEM_ID, "studioSelectedAbility", created.item.id);
  }

  async #persistTree(tree, { recordHistory = true } = {}) {
    if (recordHistory) {
      try {
        const previous = this.#readTree();
        if (deterministicJson(previous) !== deterministicJson(tree)) {
          this._treeUndo ??= [];
          this._treeUndo.push(previous);
          if (this._treeUndo.length > 50) this._treeUndo.shift();
          this._treeRedo = [];
        }
      } catch (_error) { /* o validador exibirá JSON inválido */ }
    }
    this.#writeTree(tree);
    await globalThis.game.settings.set(SYSTEM_ID, "studioTreeDraft", deterministicJson(tree));
    if (this._treeItemId) {
      const saved = await saveWorldContentDraft(this._treeItemId, tree);
      if (!saved.ok) throw new Error((saved.errors ?? [saved.reason]).join(" "));
      return;
    }
    const created = await createWorldContentDraft({
      definition: tree,
      metadata: {
        contentType: "tree",
        definitionId: tree.id,
        definitionVersion: Number.isInteger(tree.version) ? `0.${tree.version}.0` : String(tree.version ?? "0.1.0"),
        name: tree.title ?? tree.name,
        profile: "sandbox",
        visibility: "gm"
      }
    });
    if (!created.ok) throw new Error((created.errors ?? [created.reason]).join(" "));
    this._treeItemId = created.item.id;
    await globalThis.game.settings.set(SYSTEM_ID, "studioSelectedTree", created.item.id);
  }

  async #addStep(event) {
    event.preventDefault();
    const ability = this.#readAbility();
    const preset = String(this.element.find("select[name='presetToAdd']").val());
    ability.steps = [...(ability.steps ?? []), { preset }];
    await this.#persistAbility(ability);
    this.render();
  }

  async #moveStep(event) {
    event.preventDefault();
    const ability = this.#readAbility();
    ability.steps = reorderStep(ability.steps, Number(event.currentTarget.dataset.index), Number(event.currentTarget.dataset.direction));
    await this.#persistAbility(ability);
    this.render();
  }

  async #removeStep(event) {
    event.preventDefault();
    const ability = this.#readAbility();
    ability.steps = (ability.steps ?? []).filter((_step, index) => index !== Number(event.currentTarget.dataset.index));
    await this.#persistAbility(ability);
    this.render();
  }

  async #addNode(event) {
    event.preventDefault();
    const id = globalThis.window.prompt("ID estável do novo nó:");
    if (!id) return;
    const title = globalThis.window.prompt("Título:", id) ?? id;
    try {
      await this.#persistTree(addTreeNode(this.#readTree(), { id, title, x: 320, y: 240 }));
      this.render();
    } catch (error) { globalThis.ui.notifications.error(error.message); }
  }

  async #duplicateNode(event) {
    event.preventDefault();
    const selected = String(this.element.find("[name='node.id']").val() ?? "");
    if (!selected) return globalThis.ui.notifications.warn("Selecione um nó primeiro.");
    const newId = globalThis.window.prompt("ID estável da cópia:", `${selected}-copy`);
    if (!newId) return;
    try {
      await this.#persistTree(duplicateTreeNode(this.#readTree(), selected, newId));
      this.render();
    } catch (error) { globalThis.ui.notifications.error(error.message); }
  }

  async #removeNode(event) {
    event.preventDefault();
    const selected = String(this.element.find("[name='node.id']").val() ?? "");
    if (!selected) return globalThis.ui.notifications.warn("Selecione um nó primeiro.");
    if (!globalThis.window.confirm(`Remover ${selected} e suas arestas visuais?`)) return;
    try {
      await this.#persistTree(removeTreeNode(this.#readTree(), selected));
      this.render();
    } catch (error) { globalThis.ui.notifications.error(error.message); }
  }

  async #undoTree(event) {
    event.preventDefault();
    const previous = this._treeUndo?.pop();
    if (!previous) return globalThis.ui.notifications.warn("Nada para desfazer nesta sessão.");
    this._treeRedo ??= [];
    this._treeRedo.push(this.#readTree());
    await this.#persistTree(previous, { recordHistory: false });
    this.render();
  }

  async #redoTree(event) {
    event.preventDefault();
    const next = this._treeRedo?.pop();
    if (!next) return globalThis.ui.notifications.warn("Nada para refazer nesta sessão.");
    this._treeUndo ??= [];
    this._treeUndo.push(this.#readTree());
    await this.#persistTree(next, { recordHistory: false });
    this.render();
  }

  async #connectNodes(event) {
    event.preventDefault();
    const from = String(this.element.find("select[name='edgeFrom']").val());
    const to = String(this.element.find("select[name='edgeTo']").val());
    const role = String(this.element.find("select[name='edgeRole']").val());
    try {
      await this.#persistTree(connectTreeNodes(this.#readTree(), { from, to, role }));
      this.render();
    } catch (error) { globalThis.ui.notifications.error(error.message); }
  }

  #fitTree(event) {
    event.preventDefault();
    this._treePan = { x: 10, y: 10, scale: 0.75 };
    this.#applyTreeTransform();
  }

  async #updateBackground(event) {
    event.preventDefault();
    try {
      const tree = setTreeBackground(this.#readTree(), this.element.find("[name='treeBackground']").val());
      await this.#persistTree(tree);
      this.render();
    } catch (error) { globalThis.ui.notifications.error(error.message); }
  }

  #pickBackground(event) {
    event.preventDefault();
    const Picker = globalThis.FilePicker ?? globalThis.foundry?.applications?.apps?.FilePicker;
    if (!Picker) return globalThis.ui.notifications.warn("FilePicker não está disponível neste runtime.");
    const picker = new Picker({
      type: "image",
      current: String(this.element.find("[name='treeBackground']").val() ?? ""),
      callback: async (path) => {
        try {
          const tree = setTreeBackground(this.#readTree(), path);
          await this.#persistTree(tree);
          this.render();
        } catch (error) { globalThis.ui.notifications.error(error.message); }
      }
    });
    picker.browse();
  }

  #filterPresets(event) {
    const query = String(event.currentTarget.value).toLowerCase();
    this.element.find("[data-preset-id]").each((_index, element) => {
      element.hidden = !String(element.dataset.presetId).toLowerCase().includes(query);
    });
  }

  #filterTree(event) {
    const query = String(event.currentTarget.value).toLowerCase();
    this.element.find("[data-tree-node]").each((_index, element) => {
      element.hidden = !String(element.textContent).toLowerCase().includes(query);
    });
  }

  #selectNode(event) {
    const nodeId = event.currentTarget.dataset.nodeId;
    const node = this.#readTree().nodes.find(({ id }) => id === nodeId);
    if (!node) return;
    this.element.find("[name='node.id']").val(node.id);
    this.element.find("[name='node.title']").val(node.title);
    this.element.find("[name='node.cost']").val(node.cost ?? 0);
    this.element.find("[name='node.wallet']").val(node.wallet ?? this.#readTree().wallet);
    this.element.find("[name='node.visibility']").val(node.visibility ?? "public");
    this.element.find("[name='node.exclusivityGroup']").val(node.exclusivityGroup ?? "");
    this.element.find("[data-node-editor]").prop("hidden", false);
  }

  async #updateNode(event) {
    event.preventDefault();
    const value = (name) => this.element.find(`[name='${name}']`).val();
    try {
      const updated = updateTreeNode(this.#readTree(), String(value("node.id")), {
        title: value("node.title"), cost: value("node.cost"), wallet: value("node.wallet"),
        visibility: value("node.visibility"), exclusivityGroup: value("node.exclusivityGroup"),
        operator: value("node.operator"), nOf: value("node.nOf"), requirements: value("node.requirements")
      });
      await this.#persistTree(updated);
      this.render();
    } catch (error) { globalThis.ui.notifications.error(error.message); }
  }

  async #newContent(event) {
    event.preventDefault();
    const contentType = String(globalThis.window.prompt("Tipo: ability, tree, class ou race", "ability") ?? "").trim();
    if (!["ability", "tree", "class", "race", "eventTable"].includes(contentType)) return globalThis.ui.notifications.warn("Tipo não suportado neste editor visual.");
    const definitionId = String(globalThis.window.prompt("ID estável (minúsculas, ponto/hífen):", `demo.${contentType}`) ?? "").trim();
    if (!definitionId) return;
    const name = String(globalThis.window.prompt("Nome:", `Demonstração ${contentType}`) ?? "").trim();
    if (!name) return;
    const definition = contentType === "tree"
      ? { schemaVersion: 1, id: definitionId, version: 1, status: "playtest", title: name, wallet: "psv", nodes: [], edges: [], requirementGroups: [] }
      : contentType === "ability"
        ? { id: definitionId, version: 1, name, status: "playtest", enabled: false, activation: { type: "manual" }, costs: [], steps: [] }
        : contentType === "eventTable"
          ? { id: definitionId, name, faces: 12, context: "combate", polarity: "negative", experimental: true, entries: [
            { id: "light", label: "Leve", from: 1, to: 5 }, { id: "moderate", label: "Moderado", from: 6, to: 9 },
            { id: "grave", label: "Grave", from: 10, to: 11 }, { id: "extreme", label: "Extremo", value: 12 }
          ] }
        : { id: definitionId, version: 1, name, status: "playtest", enabled: false, description: "Definição demonstrativa não homologada.", grants: [], treeRefs: [], abilityRefs: [] };
    const result = await createWorldContentDraft({
      definition,
      metadata: { contentType, definitionId, definitionVersion: "0.1.0", name, profile: "sandbox", visibility: "gm" }
    });
    if (!result.ok) return globalThis.ui.notifications.error((result.errors ?? [result.reason]).join(" "));
    if (contentType === "ability") await globalThis.game.settings.set(SYSTEM_ID, "studioSelectedAbility", result.item.id);
    if (contentType === "tree") await globalThis.game.settings.set(SYSTEM_ID, "studioSelectedTree", result.item.id);
    if (contentType === "class") await globalThis.game.settings.set(SYSTEM_ID, "studioSelectedClass", result.item.id);
    if (contentType === "race") await globalThis.game.settings.set(SYSTEM_ID, "studioSelectedRace", result.item.id);
    if (contentType === "eventTable") await globalThis.game.settings.set(SYSTEM_ID, "studioSelectedEventTable", result.item.id);
    globalThis.ui.notifications.info("Rascunho criado no catálogo do mundo.");
    this.render();
  }

  async #selectContent(event) {
    event.preventDefault();
    const itemId = event.currentTarget.dataset.itemId;
    const entry = worldContentCatalog().find(({ item }) => item.id === itemId);
    if (!entry) return;
    if (entry.record.contentType === "ability") await globalThis.game.settings.set(SYSTEM_ID, "studioSelectedAbility", itemId);
    if (entry.record.contentType === "tree") await globalThis.game.settings.set(SYSTEM_ID, "studioSelectedTree", itemId);
    if (entry.record.contentType === "class") await globalThis.game.settings.set(SYSTEM_ID, "studioSelectedClass", itemId);
    if (entry.record.contentType === "race") await globalThis.game.settings.set(SYSTEM_ID, "studioSelectedRace", itemId);
    if (entry.record.contentType === "eventTable") await globalThis.game.settings.set(SYSTEM_ID, "studioSelectedEventTable", itemId);
    this.render();
  }

  async #saveArchetype(event) {
    event.preventDefault();
    const type = event.currentTarget.dataset.contentType;
    const setting = type === "class" ? "studioSelectedClass" : "studioSelectedRace";
    const itemId = globalThis.game.settings.get(SYSTEM_ID, setting);
    const entry = worldContentCatalog().find(({ item }) => item.id === itemId);
    if (!entry) return globalThis.ui.notifications.warn("Selecione um rascunho no catálogo.");
    const prefix = type === "class" ? "class" : "race";
    const fields = {};
    this.element.find(`[name^='${prefix}.']`).each((_index, input) => {
      fields[input.name.slice(prefix.length + 1)] = input.value;
    });
    const definition = updateArchetypeFromFields(entry.record.definition, fields, type);
    const validation = type === "class" ? validateClassDefinition(definition) : validateRaceDefinition(definition);
    if (!validation.valid) return globalThis.ui.notifications.error(validation.errors.join(" "));
    const saved = await saveWorldContentDraft(itemId, definition);
    if (!saved.ok) return globalThis.ui.notifications.error((saved.errors ?? [saved.reason]).join(" "));
    globalThis.ui.notifications.info(`${type === "class" ? "Classe" : "Raça"} demonstrativa salva sem homologação.`);
    this.render();
  }

  async #saveEventTable(event) {
    event.preventDefault();
    const itemId = globalThis.game.settings.get(SYSTEM_ID, "studioSelectedEventTable");
    const entry = worldContentCatalog().find(({ item }) => item.id === itemId);
    if (!entry) return globalThis.ui.notifications.warn("Selecione um rascunho de tabela.");
    try {
      const definition = {
        ...structuredClone(entry.record.definition),
        name: String(this.element.find("[name='eventTable.name']").val() ?? ""),
        faces: Number(this.element.find("[name='eventTable.faces']").val()),
        context: String(this.element.find("[name='eventTable.context']").val()),
        polarity: String(this.element.find("[name='eventTable.polarity']").val()),
        entries: JSON.parse(String(this.element.find("[name='eventTable.entries']").val()))
      };
      const validation = validateEventTable(definition);
      if (!validation.valid) throw new Error(validation.errors.join(" "));
      const saved = await saveWorldContentDraft(itemId, definition);
      if (!saved.ok) throw new Error((saved.errors ?? [saved.reason]).join(" "));
      globalThis.ui.notifications.info("Tabela validada e salva; consequências continuam contextuais.");
      this.render();
    } catch (error) { globalThis.ui.notifications.error(error.message); }
  }

  async #duplicateContent(event) {
    event.preventDefault();
    const version = globalThis.window.prompt("SemVer da nova revisão:", "0.2.0");
    if (!version) return;
    const result = await duplicateWorldContent(event.currentTarget.dataset.itemId, version);
    if (!result.ok) return globalThis.ui.notifications.error((result.errors ?? [result.reason]).join(" "));
    globalThis.ui.notifications.info("Revisão criada como novo rascunho; o snapshot anterior permanece fixo.");
    this.render();
  }

  async #archiveContent(event) {
    event.preventDefault();
    const entry = worldContentCatalog().find(({ item }) => item.id === event.currentTarget.dataset.itemId);
    if (!entry) return;
    const result = await archiveWorldContent(entry.record);
    if (!result.ok) return globalThis.ui.notifications.error(result.reason);
    globalThis.ui.notifications.info("Conteúdo arquivado no catálogo sem alterar o snapshot.");
    this.render();
  }

  async #assignContent(event) {
    event.preventDefault();
    const entry = worldContentCatalog().find(({ item }) => item.id === event.currentTarget.dataset.itemId);
    if (!entry || entry.record.status !== "published") return globalThis.ui.notifications.warn("Somente snapshots publicados podem ser atribuídos.");
    const actorId = globalThis.window.prompt("ID do Actor que receberá o snapshot:");
    const actor = globalThis.game.actors.get(actorId);
    if (!actor) return globalThis.ui.notifications.warn("Actor não encontrado.");
    const result = await requestAuthoritativeCommand({
      type: "content.assign",
      actorId: actor.id,
      definitionId: entry.record.definitionId,
      definitionVersion: entry.record.definitionVersion,
      expectedVersion: actor.system.progression.version
    });
    if (!result.ok) return globalThis.ui.notifications.error(`Atribuição recusada: ${result.reason}.`);
    globalThis.ui.notifications.info(`${entry.record.name} atribuído com versão fixa.`);
  }

  async #exportContent(event) {
    event.preventDefault();
    const entry = worldContentCatalog().find(({ item }) => item.id === event.currentTarget.dataset.itemId);
    if (!entry) return;
    const text = exportContentRecord(entry.record);
    try {
      await globalThis.navigator.clipboard.writeText(text);
      globalThis.ui.notifications.info("Conteúdo exportado para a área de transferência.");
    } catch (_error) {
      globalThis.window.prompt("Copie o JSON validado:", text);
    }
  }

  async #importContent(event) {
    event.preventDefault();
    const text = globalThis.window.prompt("Cole o JSON exportado:");
    if (!text) return;
    const result = await importWorldContent(text);
    if (!result.ok) return globalThis.ui.notifications.error((result.errors ?? [result.reason]).join(" "));
    globalThis.ui.notifications.info("Conteúdo importado como rascunho validado.");
    this.render();
  }

  #zoomTree(event) {
    event.preventDefault();
    this._treePan ??= { x: 0, y: 0, scale: 1 };
    this._treePan.scale = Math.max(0.4, Math.min(2, this._treePan.scale + (event.originalEvent.deltaY < 0 ? 0.1 : -0.1)));
    this.#applyTreeTransform();
  }

  #applyTreeTransform() {
    const view = this._treePan ?? { x: 0, y: 0, scale: 1 };
    this.element.find("[data-tree-layer]").css("transform", `translate(${view.x}px, ${view.y}px) scale(${view.scale})`);
  }

  #startPan(event) {
    if (event.target.closest?.("[data-tree-node]")) return;
    this._treePan ??= { x: 0, y: 0, scale: 1 };
    const start = { x: event.originalEvent.clientX, y: event.originalEvent.clientY, panX: this._treePan.x, panY: this._treePan.y };
    const move = (moveEvent) => {
      this._treePan.x = start.panX + moveEvent.clientX - start.x;
      this._treePan.y = start.panY + moveEvent.clientY - start.y;
      this.#applyTreeTransform();
    };
    const stop = () => {
      globalThis.window.removeEventListener("pointermove", move);
      globalThis.window.removeEventListener("pointerup", stop);
    };
    globalThis.window.addEventListener("pointermove", move);
    globalThis.window.addEventListener("pointerup", stop);
  }

  #startNodeDrag(event) {
    if (event.currentTarget.dataset.nodeId === undefined) return;
    event.preventDefault();
    const nodeId = event.currentTarget.dataset.nodeId;
    const startX = event.originalEvent.clientX;
    const startY = event.originalEvent.clientY;
    const tree = this.#readTree();
    const node = tree.nodes.find(({ id }) => id === nodeId);
    if (!node) return;
    const move = (moveEvent) => {
      const gridSize = this.element.find("[name='treeSnap']").prop("checked") ? 20 : 1;
      const moved = moveTreeNode(tree, nodeId, node.x + moveEvent.clientX - startX, node.y + moveEvent.clientY - startY, gridSize);
      this.#writeTree(moved);
      this.element.find(`[data-tree-node][data-node-id='${nodeId}']`).css({ left: `${moved.nodes.find(({ id }) => id === nodeId).x}px`, top: `${moved.nodes.find(({ id }) => id === nodeId).y}px` });
    };
    const stop = async () => {
      globalThis.window.removeEventListener("pointermove", move);
      globalThis.window.removeEventListener("pointerup", stop);
      const moved = JSON.parse(String(this.element.find("textarea[name='treeDraft']").val()));
      if (deterministicJson(tree) !== deterministicJson(moved)) {
        this._treeUndo ??= [];
        this._treeUndo.push(tree);
        this._treeRedo = [];
      }
      await this.#persistTree(moved, { recordHistory: false });
      this.render();
    };
    globalThis.window.addEventListener("pointermove", move);
    globalThis.window.addEventListener("pointerup", stop);
  }
}
