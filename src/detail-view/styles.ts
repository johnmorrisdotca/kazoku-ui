import { BASE_STYLES } from "../shared/base.ts";
import { COLLAPSED_PX, PHONE_MAX_WIDTH_PX } from "./detail.ts";

// A full-screen view. On a wide screen, two panes: the subject as large as the height allows with the player under it, and on the right the header, the tabs and a scrolling panel.
// On a phone, one column: the subject on top, full width, then the player, the header and the tabs; scrolling takes the subject up into a small sticky header (the element sets
// --_visible as the page scrolls) so it is never lost. The bar (previous, next, close) is always in sight.
export const STYLES = `${BASE_STYLES}
:host { display: none; position: fixed; inset: 0; z-index: var(--kazoku-detail-z, 1000); background: var(--_surface); font-weight: 400; --_small: ${COLLAPSED_PX}px; --_bar: 56px; --_gap: 16px; }
:host([open]) { display: block; }
.shell { box-sizing: border-box; height: 100%; display: grid; grid-template-columns: minmax(0, 1fr) minmax(22rem, 34rem); grid-template-rows: auto auto auto minmax(0, 1fr) auto; column-gap: var(--_gap); padding: 0 var(--_gap); overflow: hidden; }
.bar { grid-column: 2; grid-row: 1; display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: var(--_bar); padding-top: 8px; }
.steps { display: flex; gap: 8px; }
.bar, .tabs { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
.stage { grid-column: 1; grid-row: 1 / 5; min-width: 0; min-height: 0; overflow: hidden; display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr); padding: var(--_gap) 0; }
.subject { min-width: 0; min-height: 0; display: grid; place-items: center; overflow: hidden; }
.player { grid-column: 1; grid-row: 5; min-width: 0; padding: 0 0 var(--_gap); }
.head { grid-column: 2; grid-row: 2; min-width: 0; display: grid; gap: 4px; padding: 4px 0 12px; }
.head ::slotted([slot="title"]) { margin: 0; font-size: 1.5rem; font-weight: 700; line-height: 1.25; overflow-wrap: anywhere; }
.head ::slotted([slot="subtitle"]) { margin: 0; color: color-mix(in srgb, var(--_ink) 70%, transparent); font-weight: 400; line-height: 1.5; overflow-wrap: anywhere; }
.badge { display: flex; flex-wrap: wrap; gap: 6px; }
.tabs { grid-column: 2; grid-row: 3; display: flex; gap: 4px; overflow-x: auto; scrollbar-width: none; border-bottom: 1px solid var(--_line); background: var(--_surface); }
.tabs::-webkit-scrollbar { display: none; }
.tabs button { flex: none; border: 0; border-bottom: 3px solid transparent; border-radius: 0; background: transparent; padding: 0 14px; min-height: var(--_h); font-weight: 600; }
.tabs button:hover:not(:disabled) { border-color: var(--_line); }
.tabs button[aria-selected="true"] { border-bottom-color: var(--_ink); background: transparent; color: var(--_ink); }
.panel { grid-column: 2; grid-row: 4 / 6; min-width: 0; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 16px 2px var(--_gap); }
.close svg, .steps svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
::slotted([hidden]) { display: none !important; }
::slotted([slot="subject"]) { max-width: 100%; max-height: 100%; }
@media (max-width: ${PHONE_MAX_WIDTH_PX}px) {
  :host { --_full: min(100vw, 52dvh); --_visible: var(--_full); }
  .shell { display: block; overflow-y: auto; overscroll-behavior: contain; padding: 0; }
  .bar { position: sticky; top: 0; z-index: 4; box-sizing: border-box; height: var(--_bar); padding: 0 8px; background: var(--_surface); }
  .stage { position: sticky; z-index: 3; top: calc(var(--_bar) + var(--_small) - var(--_full)); height: var(--_full); display: flex; flex-direction: column; justify-content: flex-end; padding: 0; background: var(--_surface); }
  .subject { flex: none; height: var(--_visible); width: 100%; }
  .player { padding: 0 12px 8px; }
  .head { padding: 4px 12px 8px; }
  .tabs { position: sticky; z-index: 2; top: calc(var(--_bar) + var(--_small)); padding: 0 8px; }
  .panel { overflow: visible; padding: 16px 12px 32px; }
}
`;
