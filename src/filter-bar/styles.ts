import { BASE_STYLES } from "../shared/base.ts";

// On a desk: one chip for each filter, each opening a menu of ticks. On a phone (700 px or less): one Filters button and a bottom sheet. A chip is 44 px tall for a finger, 36 px for a mouse.
export const STYLES = `${BASE_STYLES}
:host([hidden]) { display: none; }
:host { display: block; max-width: 100%; }
.bar { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.chips { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.chip { position: relative; }
.chip-button { gap: 0; }
.chip-name { font-weight: 600; }
.chip-value { font-weight: 500; margin-left: 0.3em; }
.chip.on .chip-button, .opener.on { border-color: var(--_on); background: color-mix(in srgb, var(--_btn), var(--_on) 16%); }
.opener { display: none; }
.badge { display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box; min-width: 22px; height: 22px; padding: 0 6px; border-radius: 11px; background: var(--_ink); color: var(--_surface); font-size: 0.75rem; }
.menu { position: absolute; z-index: 30; top: calc(100% + 4px); left: 0; box-sizing: border-box; display: flex; flex-direction: column; gap: 4px; min-width: 100%; max-width: calc(100vw - 16px); max-height: min(60vh, 420px); overflow: auto; padding: 8px; border: 1px solid var(--_line); border-radius: 12px; background: var(--_surface); box-shadow: 0 8px 28px rgb(0 0 0 / 18%); }
.menu.grid { display: grid; grid-template-columns: repeat(3, minmax(4.5rem, 1fr)); width: max-content; max-width: min(22rem, calc(100vw - 16px)); }
.menu.right { left: auto; right: 0; }
.item { justify-content: flex-start; }
.item { border-color: transparent; background: transparent; }
.item[aria-checked="true"] { background: color-mix(in srgb, var(--_surface), var(--_ink) 10%); }
.sheet { box-sizing: border-box; position: fixed; inset: auto 0 0 0; margin: 0; width: 100%; max-width: none; max-height: 85vh; padding: 0; border: 1px solid var(--_line); border-radius: 16px 16px 0 0; background: var(--_surface); color: var(--_ink); overflow: hidden; }
.sheet[open] { display: flex; flex-direction: column; }
.sheet::backdrop { background: rgb(0 0 0 / 40%); }
@media (prefers-reduced-motion: no-preference) {
  .sheet[open] { animation: rise 0.2s ease-out; }
  @keyframes rise { from { transform: translateY(24px); opacity: 0; } to { transform: none; opacity: 1; } }
}
.sheet-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 8px 16px; }
.sheet-title { margin: 0; font-size: 1.1rem; }
.sheet-body { flex: 1 1 auto; overflow: auto; padding: 0 16px; }
.row { padding: 8px 0; }
.row-name { display: block; margin-bottom: 4px; font-size: 0.85rem; }
.bar, .sheet-head, .row-name, .sheet-foot { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
.choices { display: flex; flex-wrap: wrap; gap: 4px; }
.sheet-foot { display: flex; flex-wrap: wrap; gap: 8px; padding: 12px 16px max(12px, env(safe-area-inset-bottom)); border-top: 1px solid var(--_line); }
.show, .show:hover:not(:disabled) { flex: 1 1 auto; background: var(--_main); color: var(--_main-ink); border-color: var(--_main); }
@media (max-width: 700px) {
  .chips { display: none; }
  .opener { display: inline-flex; }
}
`;
