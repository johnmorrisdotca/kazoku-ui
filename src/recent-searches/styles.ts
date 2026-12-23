export const STYLES = `
:host {
  display: block;
  color-scheme: light dark;
  --_surface: var(--kazoku-surface, var(--surface, light-dark(#fbf8f1, #1d201e)));
  --_ink: var(--kazoku-ink, var(--ink, light-dark(#1f2320, #ece8dc)));
  --_rule: var(--kazoku-line, var(--rule, light-dark(#ddd6c6, #3a3d38)));
  --_accent: var(--kazoku-accent, var(--accent, #b5452c));
  --_h: var(--kazoku-control-height, 36px);
  --_r: var(--kazoku-control-radius, 8px);
}
:host([data-scheme="light"]), :host([theme="light"]) { color-scheme: light; }
:host([data-scheme="dark"]), :host([theme="dark"]) { color-scheme: dark; }
:host([data-scheme][theme="light"]) { color-scheme: light; }
:host([data-scheme][theme="dark"]) { color-scheme: dark; }
:host([theme="light"]), :host([theme="dark"]) {
  --_surface: var(--kazoku-surface, light-dark(#fbf8f1, #1d201e));
  --_ink: var(--kazoku-ink, light-dark(#1f2320, #ece8dc));
  --_rule: var(--kazoku-line, light-dark(#ddd6c6, #3a3d38));
}
@media (pointer: coarse) { :host { --_h: var(--kazoku-control-height, 44px); } }
[hidden] { display: none !important; }
button, #recent-title { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
section {
  box-sizing: border-box;
  margin-block-start: 4px;
  padding: 4px;
  border: 1px solid var(--_rule);
  border-radius: var(--radius, 16px);
  background: var(--_surface);
  color: var(--_ink);
  font-family: var(--font, inherit);
}
p { margin: 0; padding: 8px 12px 4px; font-size: .85em; font-weight: 600; }
ul {
  list-style: none;
  margin: 0;
  padding: 4px;
  max-block-size: min(18rem, 40vh);
  overflow: auto;
}
li { display: grid; grid-template-columns: minmax(0, 1fr) var(--_h); }
button {
  box-sizing: border-box;
  min-inline-size: var(--_h);
  min-block-size: var(--_h);
  border: 0;
  border-radius: var(--_r);
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
  touch-action: manipulation;
}
button:hover, button[data-active] { background: color-mix(in srgb, var(--_ink) 10%, var(--_surface)); }
button:focus-visible { outline: 3px solid var(--_accent); outline-offset: -3px; }
.pick { padding: 0 12px; text-align: start; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.remove { font-size: 1.25em; }
.clear { padding: 0 12px; border-block-start: 1px solid var(--_rule); border-radius: 0 0 var(--_r) var(--_r); inline-size: 100%; text-align: start; }
.status { position: absolute; clip-path: inset(50%); block-size: 1px; inline-size: 1px; overflow: hidden; white-space: nowrap; }
`;
