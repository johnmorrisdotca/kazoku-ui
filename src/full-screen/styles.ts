import { BASE_STYLES } from "../shared/base.ts";
import { FULL_MIN_WIDTH_PX } from "./full.ts";

// One button that floats at the bottom right: beside a 1,100 px column where there is room, over its corner where there is not. A phone does not show it.
export const STYLES = `${BASE_STYLES}
:host { position: fixed; right: max(16px, calc(50vw - 550px - 12rem)); bottom: 16px; z-index: 50; }
:host([data-on]) { right: 24px; }
button { min-height: 44px; padding: 0 16px; border-radius: 22px; box-shadow: 0 2px 10px rgb(0 0 0 / 20%); }
svg { fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
@media (max-width: ${FULL_MIN_WIDTH_PX - 1}px) { :host { display: none; } }
@media print { :host { display: none; } }
`;
