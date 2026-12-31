// Importing this registers <kazoku-full-screen>, unless the tag is already taken (the first definition wins; see view-controls/define.ts for why).
import { FullScreenElement, TAG } from "./element.ts";

export function defineFullScreen(registry: CustomElementRegistry = customElements): boolean {
  if (registry.get(TAG) !== undefined) return false;
  registry.define(TAG, FullScreenElement);
  return true;
}

defineFullScreen();
