import { selectEventTrigger } from "../domain/events.js";

export async function sendTransparentRoll({ actor, label, test }) {
  const roll = await new globalThis.Roll(test.formula).evaluate();
  const d20Results = (roll.dice ?? []).filter((die) => Number(die.faces) === 20).flatMap((die) => die.results ?? []);
  const effective = d20Results.find((result) => result.active !== false) ?? d20Results[0];
  const discardedNaturals = d20Results.filter((result) => result !== effective && result.active === false).map((result) => Number(result.result));
  const actionId = globalThis.foundry.utils.randomID();
  const event = effective ? selectEventTrigger({
    natural: Number(effective.result),
    effective: true,
    discardedNaturals,
    actionId,
    rollId: roll.id ?? actionId
  }) : null;
  const flavor = await globalThis.renderTemplate(
    "systems/in-the-mind/templates/chat/test-card.hbs",
    { label, test, event }
  );
  return roll.toMessage({
    speaker: globalThis.ChatMessage.getSpeaker({ actor }),
    flavor,
    flags: {
      "in-the-mind": {
        actionId,
        eventTrigger: event?.triggered ? event : null
      }
    }
  });
}
