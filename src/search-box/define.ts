// Importing this registers <kazoku-search-box>, unless the tag is already registered (the first definition wins).
import { SearchBoxElement, TAG } from "./element.ts";

/**
 * Registers `<kazoku-search-box>` in `registry`, and does nothing if the tag is already registered. Returns whether it registered.
 *
 * @example
 * defineSearchBox(); // true the first time, false if the tag is already registered
 */
export function defineSearchBox(registry: CustomElementRegistry = customElements): boolean {
  if (registry.get(TAG) !== undefined) return false;
  registry.define(TAG, SearchBoxElement);
  return true;
}

defineSearchBox();
