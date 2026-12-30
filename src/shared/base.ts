// The base styles of every part: the colours as custom properties on the host (--kazoku-ink, --kazoku-surface, --kazoku-line, --kazoku-accent), light and dark
// (`data-scheme`, set by `watchScheme`, or `theme="light|dark"` set by the page), the button (36 px, or 44 px for touch) and the focus ring.
export const CONTROL_VARS = `
:host {
  --_h: var(--kazoku-control-height, 36px);
  --_seg: calc(var(--_h) - 6px);
  --_r: var(--kazoku-control-radius, 8px);
  --_btn: oklab(from var(--_surface) calc(max(l, min(0.992, l + clamp(0, (l - 0.9) * 9, 0.02))) + clamp(0, (0.5 - l) * 9, 0.045)) a b);
  --_btn-line: color-mix(in srgb, var(--_line), var(--_ink) 10%);
  --_tray: oklab(from var(--_surface) calc(l - clamp(0, (l - 0.5) * 9, 0.08) + clamp(0, (0.5 - l) * 9, 0.03)) a b);
  --_raise: oklab(from var(--_surface) calc(max(l, min(0.992, l + clamp(0, (l - 0.9) * 9, 0.02))) + clamp(0, (0.5 - l) * 9, 0.14)) a b);
  --_on: var(--kazoku-on, color-mix(in srgb, var(--_accent), var(--_ink) 25%));
  --_main: var(--kazoku-primary, var(--_accent));
  --_main-ink: var(--kazoku-primary-ink, var(--_surface));
}
@media (pointer: coarse) { :host { --_h: var(--kazoku-control-height, 44px); --_seg: var(--_h); } }
`;

/** A button, a selected choice, and a segmented row of choices (`.seg`) where the selected one is raised. */
export const CONTROL_STYLES = `
button { -webkit-appearance: none; appearance: none; box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-width: var(--_h); min-height: var(--_h); margin: 0; padding: 0 13px; border: 1px solid var(--_btn-line); border-radius: var(--_r); background: var(--_btn); color: var(--_ink); font: inherit; cursor: pointer; white-space: nowrap; }
button:hover:not(:disabled) { background: color-mix(in srgb, var(--_btn), var(--_ink) 7%); }
button:focus-visible { outline: 2px solid var(--_ink); outline-offset: 2px; }
button[aria-pressed="true"], button[aria-pressed="true"]:hover:not(:disabled) { background: color-mix(in srgb, var(--_btn), var(--_on) 16%); border-color: var(--_on); }
button:disabled { opacity: 0.4; cursor: default; }
.group.seg, .seg { display: inline-flex; flex-wrap: wrap; gap: 2px; padding: 3px; border-radius: calc(var(--_r) + 1px); background: var(--_tray); }
.seg button { min-height: var(--_seg); border-color: transparent; border-radius: calc(var(--_r) - 2px); background: transparent; }
.seg button[aria-pressed="true"], .seg button[aria-pressed="true"]:hover:not(:disabled) { border-color: transparent; background: var(--_raise); box-shadow: 0 1px 2px rgb(0 0 0 / 22%); }
@media (forced-colors: active) { button[aria-pressed="true"], button[aria-checked="true"], button[aria-selected="true"] { outline: 2px solid Highlight; outline-offset: -2px; } }
`;

/** The base styles without a size for pictures, for a part that shows a picture the page gives it. */
export const PLAIN_STYLES = `${CONTROL_VARS}
:host {
  --_ink: var(--kazoku-ink, #1b1b1f);
  --_surface: var(--kazoku-surface, #ffffff);
  --_line: var(--kazoku-line, #c9ccd3);
  --_accent: var(--kazoku-accent, #2457d6);
  display: inline-block;
  box-sizing: border-box;
  color: var(--_ink);
  font: 600 0.9rem/1.2 system-ui, -apple-system, "Hiragino Sans", "Noto Sans JP", "Segoe UI", sans-serif;
  color-scheme: light dark;
}
@media (prefers-color-scheme: dark) {
  :host(:not([theme="light"]):not([data-scheme="light"])) {
    --_ink: var(--kazoku-ink, #f1f2f6);
    --_surface: var(--kazoku-surface, #1c1d22);
    --_line: var(--kazoku-line, #4a4d58);
    --_accent: var(--kazoku-accent, #8fb0ff);
  }
}
:host([theme="dark"]), :host([data-scheme="dark"]:not([theme="light"])) {
  --_ink: var(--kazoku-ink, #f1f2f6);
  --_surface: var(--kazoku-surface, #1c1d22);
  --_line: var(--kazoku-line, #4a4d58);
  --_accent: var(--kazoku-accent, #8fb0ff);
  color-scheme: dark;
}
:host([theme="light"]) { color-scheme: light; }
[hidden] { display: none !important; }
/* Control labels are not selectable, so dragging or long-pressing across a row of controls selects nothing. Parts add their own captions and readouts. */
button, summary, select, label, [role="button"], [role="tab"], [role="switch"], [role="checkbox"], [role="radio"], [role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"], [role="option"], input[type="range"], input[type="checkbox"], input[type="radio"], .group, .lbl { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
.vh { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.group { display: inline-flex; align-items: center; flex-wrap: wrap; gap: 4px; }
${CONTROL_STYLES}`;

export const ICON_SIZE = "{ width: 18px; height: 18px; fill: currentColor; flex: none; }";

export const BASE_STYLES = `${PLAIN_STYLES}svg ${ICON_SIZE}
`;
