// Importing this registers <kazoku-filter-bar>, unless the tag is already taken (the first definition wins).
import { FilterBarElement, TAG } from "./element.ts";

export function defineFilterBar(registry: CustomElementRegistry = customElements): boolean {
  if (registry.get(TAG) !== undefined) return false;
  registry.define(TAG, FilterBarElement);
  return true;
}

defineFilterBar();
