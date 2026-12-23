export const STYLES = `
:host {
  display: block;
  color-scheme: light dark;
  --_surface: var(--kazoku-surface, var(--surface, light-dark(#fbf8f1, #1d201e)));
  --_ink: var(--kazoku-ink, var(--ink, light-dark(#1f2320, #ece8dc)));
  --_muted: var(--kazoku-muted, var(--muted, light-dark(#666a63, #a9ada4)));
  --_rule: var(--kazoku-line, var(--rule, light-dark(#ddd6c6, #3a3d38)));
  --_accent: var(--kazoku-accent, var(--accent, #b5452c));
  --_h: var(--kazoku-control-height, 36px);
  --_r: var(--kazoku-control-radius, 8px);
}
:host([data-scheme="light"]), :host([theme="light"]) { color-scheme: light; }
:host([data-scheme="dark"]), :host([theme="dark"]) { color-scheme: dark; }
:host([theme="light"]), :host([theme="dark"]) {
  --_surface: var(--kazoku-surface, light-dark(#fbf8f1, #1d201e));
  --_ink: var(--kazoku-ink, light-dark(#1f2320, #ece8dc));
  --_muted: var(--kazoku-muted, light-dark(#666a63, #a9ada4));
  --_rule: var(--kazoku-line, light-dark(#ddd6c6, #3a3d38));
}
:host(kazoku-favourite-button) { display: inline-block; }
@media (pointer: coarse) { :host { --_h: var(--kazoku-control-height, 44px); } }
[hidden] { display: none !important; }
button { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
button, input, a { font: inherit; color: inherit; }
button {
  box-sizing: border-box;
  min-inline-size: var(--_h);
  min-block-size: var(--_h);
  border: 0;
  border-radius: var(--_r);
  background: transparent;
  cursor: pointer;
  touch-action: manipulation;
}
button:hover { background: color-mix(in srgb, var(--_ink) 10%, var(--_surface)); }
button:focus-visible, input:focus-visible, a:focus-visible { outline: 3px solid var(--_accent); outline-offset: 2px; }
.heart { display: inline-grid; place-items: center; }
.heart svg { inline-size: 24px; block-size: 24px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linejoin: round; }
.heart[aria-pressed="true"] { color: var(--_accent); }
.heart[aria-pressed="true"] svg { fill: currentColor; }
section { box-sizing: border-box; padding: 12px; border: 1px solid var(--_rule); border-radius: var(--radius, 16px); background: var(--_surface); color: var(--_ink); font-family: var(--font, inherit); }
header { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
h2 { margin: 0; font-size: 1.1em; }
.count { color: var(--_muted); font-size: .85em; }
input[type="search"], .note { box-sizing: border-box; inline-size: 100%; min-block-size: var(--_h); padding: 0 12px; border: 1px solid var(--_rule); border-radius: var(--_r); background: transparent; }
.search { margin-block: 8px; }
h3 { margin: 12px 0 4px; font-size: .85em; font-weight: 600; color: var(--_muted); }
ul { list-style: none; margin: 0; padding: 0; }
li { display: grid; grid-template-columns: minmax(0, 1fr) var(--_h); align-items: center; gap: 2px 8px; padding: 6px 0; border-block-start: 1px solid var(--_rule); }
li .open { grid-column: 1; min-block-size: 24px; font-weight: 600; overflow-wrap: anywhere; }
li time { grid-column: 1; color: var(--_muted); font-size: .8em; }
li .note { grid-column: 1 / -1; }
li .remove { grid-column: 2; grid-row: 1 / span 2; font-size: 1.25em; }
.tools { display: flex; flex-wrap: wrap; gap: 8px; margin-block-start: 12px; }
.tools button { padding: 0 14px; border: 1px solid var(--_rule); }
.empty { margin: 12px 0 0; color: var(--_muted); }
.status { position: absolute; clip-path: inset(50%); block-size: 1px; inline-size: 1px; overflow: hidden; white-space: nowrap; }
`;
