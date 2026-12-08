// Importing this registers <kazoku-detail-view>, unless the tag is already taken (the first definition wins; see view-controls/define.ts for why a taken tag is left alone).
import { DetailViewElement } from "./element.ts";
import { TAG } from "./index.ts";

export function defineDetailView(registry: CustomElementRegistry = customElements): boolean {
  if (registry.get(TAG) !== undefined) return false;
  registry.define(TAG, DetailViewElement);
  return true;
}

defineDetailView();
