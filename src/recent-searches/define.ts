import { RecentSearchesElement, TAG } from "./element.ts";

/** Registers the element if the tag is not taken. */
export function defineRecentSearches(registry: CustomElementRegistry = customElements): boolean {
  if (registry.get(TAG) !== undefined) return false;
  registry.define(TAG, RecentSearchesElement);
  return true;
}

defineRecentSearches();
