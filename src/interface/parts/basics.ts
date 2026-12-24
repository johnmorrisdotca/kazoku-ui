// The smallest parts, registered on demand. The card, bars and panels are built from icon buttons, buttons and the segmented switch, so each of them registers these when it first connects, unless the tags are already defined.
import { BUTTON_TAG, ButtonElement } from "./button.ts";
import { ICON_BUTTON_TAG, IconButtonElement } from "./icon-button.ts";
import { SEGMENTED_SWITCH_TAG, SegmentedSwitchElement } from "./segmented-switch.ts";

/** Registers `<kazoku-icon-button>`, `<kazoku-button>` and `<kazoku-segmented-switch>` on `registry`, skipping tags that are already defined. Returns true if it registered at least one. */
export function defineBasics(registry: CustomElementRegistry = customElements): boolean {
  let defined = false;
  if (registry.get(ICON_BUTTON_TAG) === undefined) {
    registry.define(ICON_BUTTON_TAG, IconButtonElement);
    defined = true;
  }
  if (registry.get(BUTTON_TAG) === undefined) {
    registry.define(BUTTON_TAG, ButtonElement);
    defined = true;
  }
  if (registry.get(SEGMENTED_SWITCH_TAG) === undefined) {
    registry.define(SEGMENTED_SWITCH_TAG, SegmentedSwitchElement);
    defined = true;
  }
  return defined;
}
