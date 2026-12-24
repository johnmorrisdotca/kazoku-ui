// Importing this registers <kazoku-choice-buttons>, unless the tag is already taken (the first definition wins; see view-controls/define.ts for why).
import { ChoiceButtonsElement, TAG } from "./element.ts";

export function defineChoiceButtons(registry: CustomElementRegistry = customElements): boolean {
  if (registry.get(TAG) !== undefined) return false;
  registry.define(TAG, ChoiceButtonsElement);
  return true;
}

defineChoiceButtons();
