import { selectEventTrigger } from "../domain/events.js";

const ACTION_TYPES = new Set(["attack", "damage", "healing", "cost", "modifier", "advantage", "disadvantage", "resistance", "condition", "duration", "movement", "resource", "equipment", "event", "gmDecision"]);
const DICE_FORMULA = /^\d+d\d+(?:\s*[+-]\s*\d+)?$/u;

function finite(value, label) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) throw new TypeError(`${label} deve ser finito.`);
  return parsed;
}

export function validateActionDefinition(definition) {
  const errors = [];
  if (!ACTION_TYPES.has(definition?.type)) errors.push(`Tipo de ação inválido: ${definition?.type}.`);
  if (!definition?.source?.ruleId || !definition?.source?.status) errors.push("Ação exige fonte e status da regra.");
  if (definition?.type === "attack") {
    if (!DICE_FORMULA.test(String(definition?.test?.formula ?? ""))) errors.push("Ataque exige fórmula de teste parametrizada.");
    if (!Number.isFinite(Number(definition?.defense?.value))) errors.push("Ataque exige defesa parametrizada; nenhuma CA será inventada.");
    if (!DICE_FORMULA.test(String(definition?.damage?.formula ?? ""))) errors.push("Ataque exige fórmula de dano parametrizada.");
  }
  for (const cost of definition?.costs ?? []) {
    if (!cost.resource || !Number.isFinite(Number(cost.amount)) || Number(cost.amount) < 0) errors.push("Custo exige recurso e valor finito não negativo.");
  }
  return { valid: errors.length === 0, errors };
}

export function executeActionPipeline({ definition, attacker, target, actionId, confirmGM = false, roller, previousTriggerIds = [] }) {
  const validation = validateActionDefinition(definition);
  const stages = [{ stage: "declare", ok: true }, { stage: "validate", ok: validation.valid, errors: validation.errors }];
  if (!validation.valid) return { ok: false, reason: "invalid-definition", stages };
  if (!confirmGM) return { ok: false, reason: "gm-confirmation-required", preview: true, stages };
  if (typeof roller !== "function") throw new TypeError("Pipeline exige resolvedor de rolagem.");

  const attackerBefore = structuredClone(attacker);
  const targetBefore = structuredClone(target);
  const attackerAfter = structuredClone(attacker);
  const targetAfter = structuredClone(target);
  for (const cost of definition.costs ?? []) {
    const resource = attackerAfter.resources?.[cost.resource];
    if (!resource) return { ok: false, reason: "missing-resource", stages };
    const amount = finite(cost.amount, "Custo");
    if (!cost.allowDebt && Number(resource.value) < amount) return { ok: false, reason: "insufficient-resource", stages };
    resource.value = Number(resource.value) - amount;
  }
  stages.push({ stage: "pay-confirm", ok: true });

  const attackRoll = roller(definition.test.formula, { kind: "attack", attacker, target });
  const total = finite(attackRoll.total, "Total do ataque");
  const natural = finite(attackRoll.natural, "Natural do ataque");
  stages.push({ stage: "roll", ok: true, total, natural, formula: definition.test.formula });
  const hit = total >= Number(definition.defense.value);
  stages.push({ stage: "resolve", ok: true, hit, defense: Number(definition.defense.value) });

  let damage = null;
  if (hit) {
    const damageRoll = roller(definition.damage.formula, { kind: "damage", attacker, target });
    damage = Math.max(0, finite(damageRoll.total, "Dano"));
    if (!targetAfter.resources?.pv) return { ok: false, reason: "missing-target-pv", stages };
    targetAfter.resources.pv.value = Math.max(0, Number(targetAfter.resources.pv.value) - damage);
  }
  const event = selectEventTrigger({
    natural,
    actionId,
    rollId: attackRoll.rollId ?? "attack",
    discardedNaturals: attackRoll.discardedNaturals ?? [],
    previousTriggerIds
  });
  stages.push({ stage: "apply", ok: true, damage });
  stages.push({ stage: "register", ok: true, actionId, eventIdentity: event.identity });
  return {
    ok: true,
    preview: false,
    actionId,
    hit,
    damage,
    event,
    stages,
    chat: {
      sourceRule: definition.source,
      test: { formula: definition.test.formula, total, natural },
      defense: definition.defense,
      damage: hit ? { formula: definition.damage.formula, total: damage, type: definition.damage.type ?? "parametrized" } : null,
      consequences: hit ? [`PV ${targetBefore.resources.pv.value} → ${targetAfter.resources.pv.value}`] : []
    },
    plan: {
      atomicity: "coordinated-non-atomic",
      attacker: { before: attackerBefore, after: attackerAfter },
      target: { before: targetBefore, after: targetAfter }
    }
  };
}

export async function commitActionPlan(plan, { updateAttacker, updateTarget }) {
  const applied = [];
  try {
    await updateAttacker(plan.attacker.after);
    applied.push("attacker");
    await updateTarget(plan.target.after);
    applied.push("target");
    return { ok: true, applied, compensated: [] };
  } catch (error) {
    const compensated = [];
    const compensationErrors = [];
    if (applied.includes("attacker")) {
      try {
        await updateAttacker(plan.attacker.before);
        compensated.push("attacker");
      } catch (compensationError) {
        compensationErrors.push(compensationError.message);
      }
    }
    return { ok: false, reason: "partial-write", applied, compensated, error: error.message, compensationErrors };
  }
}

export { ACTION_TYPES };
