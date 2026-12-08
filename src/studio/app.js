import { SYSTEM_ID } from "../domain/catalog.js";
import { validateGraph, validateStudioDefinition } from "../domain/studio.js";
import { executeAbility } from "../engine/ability.js";
import {
  addTreeNode, connectTreeNodes, decorateTreeForCanvas, deterministicJson,
  moveTreeNode, reorderStep, setTreeBackground, updateAbilityFromFields, updateTreeNode
} from "./editor.js";
import { publishDefinitionAsGM } from "../foundry/authority.js";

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
    const draftText = storedDraft || JSON.stringify(demoAbility, null, 2);
    const treeText = storedTree || JSON.stringify(tree, null, 2);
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
      ruleProfile: globalThis.game.settings.get(SYSTEM_ID, "ruleProfile")
    };
  }

  activateListeners(html) {
    super.activateListeners(html);
    html.find("[data-action='simulate']").on("click", (event) => this.#simulate(event));
    html.find("[data-action='publish']").on("click", (event) => this.#publish(event));
    html.find("[data-action='add-step']").on("click", (event) => this.#addStep(event));
    html.find("[data-action='move-step']").on("click", (event) => this.#moveStep(event));
    html.find("[data-action='remove-step']").on("click", (event) => this.#removeStep(event));
    html.find("[data-action='add-node']").on("click", (event) => this.#addNode(event));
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
      await globalThis.game.settings.set(SYSTEM_ID, "studioDraft", deterministicJson(draft));
      await globalThis.game.settings.set(SYSTEM_ID, "studioTreeDraft", deterministicJson(treeDraft));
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
    const text = globalThis.game.settings.get(SYSTEM_ID, "studioDraft");
    try {
      const draft = JSON.parse(text);
      const validation = validateStudioDefinition(draft);
      if (!validation.valid) throw new Error(validation.errors.join(" "));
      const result = await publishDefinitionAsGM(draft);
      if (!result.ok) throw new Error(result.reason);
      globalThis.ui.notifications.info(`Snapshot ${draft.id}@${draft.version} publicado como Item GM do mundo.`);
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
  }

  async #persistTree(tree) {
    this.#writeTree(tree);
    await globalThis.game.settings.set(SYSTEM_ID, "studioTreeDraft", deterministicJson(tree));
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
      const moved = moveTreeNode(tree, nodeId, node.x + moveEvent.clientX - startX, node.y + moveEvent.clientY - startY);
      this.#writeTree(moved);
      this.element.find(`[data-tree-node][data-node-id='${nodeId}']`).css({ left: `${moved.nodes.find(({ id }) => id === nodeId).x}px`, top: `${moved.nodes.find(({ id }) => id === nodeId).y}px` });
    };
    const stop = async () => {
      globalThis.window.removeEventListener("pointermove", move);
      globalThis.window.removeEventListener("pointerup", stop);
      await globalThis.game.settings.set(SYSTEM_ID, "studioTreeDraft", String(this.element.find("textarea[name='treeDraft']").val()));
      this.render();
    };
    globalThis.window.addEventListener("pointermove", move);
    globalThis.window.addEventListener("pointerup", stop);
  }
}
