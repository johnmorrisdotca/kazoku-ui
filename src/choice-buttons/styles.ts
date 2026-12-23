import { BASE_STYLES } from "../shared/base.ts";

// Every option on screen at once, side by side across the width of the box, wrapping to more rows when it is narrow. Each button is at least 36 px tall, 44 px for a finger; the one that is on is
// tinted with a line round it. `layout="tiles"` stacks the picture over the label. The name sits above the buttons and is hidden from the eye (not from a screen reader) by `no-label`.
export const STYLES = `${BASE_STYLES}
:host([hidden]) { display: none; }
:host { display: block; width: 100%; max-width: 100%; }
.lbl { display: block; margin: 0 0 6px; font-size: 0.8rem; }
:host([no-label]) .lbl { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.group { display: flex; align-items: stretch; flex-wrap: wrap; gap: 6px; width: 100%; }
button { flex: 1 1 7rem;  padding: 6px 14px; border-radius: var(--kui-radius-control, var(--_r)); white-space: normal; text-align: center; line-height: 1.2; overflow-wrap: anywhere; }
button[aria-checked="true"], button[aria-checked="true"]:hover:not(:disabled) { background: color-mix(in srgb, var(--_btn), var(--_on) 16%); border-color: var(--_on); box-shadow: inset 0 0 0 1px var(--_on); }
.pic { display: inline-flex; flex: none; }
.pic svg { width: 24px; height: 24px; }
:host([layout="tiles"]) button { flex-direction: column; gap: 4px; min-height: 72px; padding: 10px 8px; }
:host([layout="tiles"]) .pic svg { width: 32px; height: 32px; }
@media (prefers-reduced-motion: no-preference) {
  button { transition: background-color 0.12s, color 0.12s, border-color 0.12s; }
}
`;
