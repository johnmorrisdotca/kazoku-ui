import { BASE_STYLES } from "../shared/base.ts";

// A slider track as tall as a button (44 px for touch) with a round thumb, ticks under it, then the scale buttons and the date field. On a narrow page it wraps and never scrolls sideways.
export const STYLES = `${BASE_STYLES}
:host([hidden]) { display: none; }
:host { display: block; max-width: 100%; }
.wrap { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 12px; }
.slider { flex: 1 1 240px; min-width: 0; }
.track { position: relative; box-sizing: border-box; height: var(--_h); margin: 0 14px; touch-action: pan-y; cursor: pointer; user-select: none; -webkit-user-select: none; border-radius: 8px; }
.track::before { content: ""; position: absolute; left: 0; right: 0; top: calc(var(--_h) / 2 - 2px); height: 4px; border-radius: 2px; background: var(--_line); }
.fill { position: absolute; left: 0; top: calc(var(--_h) / 2 - 2px); height: 4px; border-radius: 2px; background: var(--_accent); }
.thumb { position: absolute; top: calc(var(--_h) / 2 - 12px); width: 24px; height: 24px; margin-left: -12px; box-sizing: border-box; border-radius: 50%; border: 2px solid var(--_ink); background: var(--_surface); }
.track:focus-visible { outline: 2px solid var(--_ink); outline-offset: 2px; }
.track[data-drag] .thumb { background: var(--_accent); }
.ticks { position: relative; height: 1.1em; margin: 0 14px; font-size: 0.7rem; font-weight: 500; opacity: 0.8; }
.ticks span { position: absolute; top: 0; transform: translateX(-50%); white-space: nowrap; }
.ticks { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
.field { box-sizing: border-box; min-width: 0; width: 11.5em; max-width: 100%; min-height: var(--_h); padding: 0 14px; border: 1px solid var(--_btn-line); border-radius: var(--_r); background: var(--_btn); color: var(--_ink); font: inherit; font-variant-numeric: tabular-nums; }
/* The text stays selectable inside a replay bar's row of controls too. */
.field { -webkit-user-select: text; user-select: text; }
.field[data-instant] { width: 15em; }
.field:focus-visible { outline: 2px solid var(--_ink); outline-offset: 2px; }
.field[aria-invalid="true"] { border-color: var(--_ink); border-style: dashed; }
.msg { flex-basis: 100%; margin: 0; font-size: 0.8rem; font-weight: 500; }
`;
