// Importing this registers <kazoku-view-controls>, unless the tag is already registered.
//
// `customElements.define` throws when a name is already registered, which can happen on a correct page: two copies of this package (an app and a widget that each bundle one, or two
// versions), the script loaded twice, or a page that registered the tag itself to supply its own element. An error here would stop the importing module, and the page's script with it. So the tag
// is defined only if it is not already registered, and the first definition wins. `customElements.get("kazoku-view-controls")` shows which one that is.
import { TAG, ViewControlsElement } from "./element.ts";

export function defineViewControls(registry: CustomElementRegistry = customElements): boolean {
  if (registry.get(TAG) !== undefined) return false;
  registry.define(TAG, ViewControlsElement);
  return true;
}

defineViewControls();
