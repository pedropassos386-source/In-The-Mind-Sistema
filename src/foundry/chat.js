export async function sendTransparentRoll({ actor, label, test }) {
  const roll = await new globalThis.Roll(test.formula).evaluate();
  const flavor = await globalThis.renderTemplate(
    "systems/in-the-mind/templates/chat/test-card.hbs",
    { label, test }
  );
  return roll.toMessage({
    speaker: globalThis.ChatMessage.getSpeaker({ actor }),
    flavor
  });
}
