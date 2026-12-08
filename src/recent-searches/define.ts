import { RecentSearchesElement, TAG } from "./element.ts";

/** Register the element if its tag is free. */
export function defineRecentSearches(registry: CustomElementRegistry = customElements): boolean {
  if (registry.get(TAG) !== undefined) return false;
  registry.define(TAG, RecentSearchesElement);
  return true;
}

defineRecentSearches();
