import { spendEnergy } from "../domain/energy.js";
import { evaluateFormula } from "./formula.js";

function clone(value) {
  return globalThis.structuredClone ? structuredClone(value) : JSON.parse(JSON.stringify(value));
}

function amountOf(value, references) {
  if (typeof value === "number") return value;
  return evaluateFormula(String(value), references);
}

function applyCost(state, cost, log, references) {
  const amount = Math.max(0, amountOf(cost.amount, references));
  const resource = state.resources?.[cost.resource];
  if (!resource) throw new RangeError(`Recurso ausente: ${cost.resource}`);
  if (cost.resource === "pen" && cost.allowDebt) {
    const result = spendEnergy(resource.value, amount, { transitionSurcharge: cost.transitionSurcharge ?? 5 });
    resource.value = result.after;
    log.push({ type: "cost", resource: cost.resource, ...result });
    return;
  }
  if (resource.value < amount) throw new RangeError(`Recurso insuficiente: ${cost.resource}`);
  const before = resource.value;
  resource.value -= amount;
  log.push({ type: "cost", resource: cost.resource, before, amount, after: resource.value });
}

function applyStep(state, step, log, references) {
  if (step.preset === "resource.add" || step.preset === "resource.restore") {
    const resource = state.resources?.[step.resource];
    if (!resource) throw new RangeError(`Recurso ausente: ${step.resource}`);
    const before = resource.value;
    resource.value = Math.min(resource.max ?? Number.POSITIVE_INFINITY, before + amountOf(step.amount, references));
    log.push({ type: step.preset, resource: step.resource, before, after: resource.value });
  } else if (step.preset === "resource.consume") {
    applyCost(state, step, log, references);
  } else if (step.preset === "condition.add") {
    state.conditions ??= [];
    if (!state.conditions.some(({ id }) => id === step.conditionId)) {
      state.conditions.push({ id: step.conditionId, duration: clone(step.duration ?? null), source: step.source ?? null });
    }
    log.push({ type: step.preset, conditionId: step.conditionId });
  } else if (step.preset === "condition.remove") {
    state.conditions = (state.conditions ?? []).filter(({ id }) => id !== step.conditionId);
    log.push({ type: step.preset, conditionId: step.conditionId });
  } else if (step.preset === "message.notify" || step.preset === "note") {
    log.push({ type: step.preset, text: String(step.text ?? "") });
  } else if (step.preset === "manual" || step.preset === "gm.requestDecision") {
    log.push({ type: step.preset, pending: true, text: String(step.text ?? "Decisão manual necessária.") });
  } else {
    throw new RangeError(`Preset não executável neste lote: ${step.preset}`);
  }
}

export function executeAbility(definition, snapshot, { preview = false, references = {} } = {}) {
  const before = clone(snapshot);
  const working = clone(snapshot);
  const log = [];
  try {
    for (const cost of definition.costs ?? []) applyCost(working, cost, log, references);
    for (const step of definition.steps ?? []) applyStep(working, step, log, references);
    return { ok: true, preview, before, after: working, log, error: null };
  } catch (error) {
    return { ok: false, preview, before, after: before, log, error: error.message, rolledBack: true };
  }
}
