import { BASE_STYLES } from "../shared/base.ts";
import { FLOAT_STYLES } from "../shared/float.ts";

// A button that opens a panel of the page's own controls. It looks like the React menu: links and buttons are rows of a list.
export const STYLES = `${BASE_STYLES}
:host { position: relative; }
.opener svg { width: 22px; height: 22px; }
.opener .chevron { width: 14px; height: 14px; fill: none; }
@media (prefers-reduced-motion: no-preference) {
  .opener .chevron { transition: transform 0.15s; }
}
.opener[aria-expanded="true"] .chevron { transform: rotate(180deg); }
.opener[aria-current="page"] { background: color-mix(in srgb, var(--_btn), var(--_ink) 10%); }
${FLOAT_STYLES}
.panel { position: absolute; right: 0; top: calc(100% + 6px); max-width: min(420px, calc(100vw - 16px)); }
.panel:focus { outline: none; }
.panel ::slotted(*) { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.panel ::slotted(:is(a, button)) { box-sizing: border-box; width: 100%; min-height: var(--_h); margin: 0; padding: 0 10px !important; border: 0 !important; border-radius: calc(var(--_r) - 2px); background: transparent; color: inherit !important; font-family: inherit; font-size: 0.85rem; font-weight: 500; line-height: 1.4; text-decoration: none !important; cursor: pointer; }
.panel ::slotted(:is(a, button):is(:hover, :focus-visible)) { background: color-mix(in srgb, var(--_ink) 9%, transparent) !important; }
.panel ::slotted([aria-current="page"]) { font-weight: 700; }
.panel ::slotted(hr) { height: 1px; margin: 5px 0; border: 0; background: var(--_line); }
`;
