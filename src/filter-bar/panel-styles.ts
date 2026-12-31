// The panel layout's styles. It follows the width of the part itself, not of the window, because a page may put it in a narrow side column.
export const PANEL_STYLES = `
.f { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; container-type: inline-size; }
.f-line { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.f-search { display: flex; flex: 1 1 16rem; min-width: 0; }
::slotted([slot="search"]) { box-sizing: border-box; flex: 1 1 auto; width: 100%; min-width: 0; min-height: var(--_h); margin: 0; padding: 0 12px; border: 1px solid var(--_btn-line); border-radius: var(--_r); background: var(--_surface); color: var(--_ink); font: inherit; font-size: 1rem; }
.f-open.on { border-color: var(--_on); background: color-mix(in srgb, var(--_btn), var(--_on) 16%); }
.f-count { min-width: 0; font-weight: 500; font-variant-numeric: tabular-nums; }
.f-count:empty { display: none; }
.f-chips { display: flex; flex-wrap: wrap; gap: 6px; margin: 0; padding: 0; list-style: none; }
.f-chips li { display: flex; min-width: 0; max-width: 100%; }
.f button { max-width: 100%; white-space: normal; overflow-wrap: anywhere; line-height: 1.25; }
.f-panel { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; padding: 10px; border: 1px solid var(--_line); border-radius: 12px; background: var(--_surface); }
.f-rows { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; }
.f-row { display: grid; grid-template-columns: 7rem minmax(0, 1fr); align-items: start; gap: 4px 8px; }
.f-name { display: flex; align-items: center; min-height: var(--_h); font-size: 0.85rem; overflow-wrap: anywhere; }
.f-body { display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; }
.f-options { display: flex; flex-wrap: wrap; gap: 6px; }
.f-n { color: color-mix(in srgb, var(--_ink) 75%, var(--_surface)); font-weight: 400; font-variant-numeric: tabular-nums; }
.f .f-more { border-style: dashed; }
.f-row[hidden] { display: none; }
.f-fold.on { border-color: var(--_on); }
.f-fold::after { content: ""; flex: none; width: 6px; height: 6px; margin-left: 8px; border: solid currentColor; border-width: 0 2px 2px 0; transform: translateY(-2px) rotate(45deg); }
.f-fold[aria-expanded="true"] { background: color-mix(in srgb, var(--_ink) 12%, var(--_surface)); }
.f-fold[aria-expanded="true"]::after { transform: translateY(1px) rotate(225deg); }
.f-none { align-self: center; }
.f-none:empty { display: none; }
.f-find { box-sizing: border-box; flex: 0 1 11rem; min-width: 0; min-height: var(--_h); margin: 0; padding: 0 10px; border: 1px solid var(--_btn-line); border-radius: var(--_r); background: var(--_surface); color: var(--_ink); font: inherit; font-size: 1rem; }
.f-find:focus-visible { outline: 2px solid var(--_ink); outline-offset: 2px; }
.f-range { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; font-weight: 500; }
.f-range label { display: inline-flex; align-items: center; gap: 6px; }
.f-range input { box-sizing: border-box; width: 6.5rem; min-height: var(--_h); margin: 0; padding: 0 8px; border: 1px solid var(--_btn-line); border-radius: var(--_r); background: var(--_surface); color: var(--_ink); font: inherit; font-size: 1rem; }
.f-range input:focus-visible { outline: 2px solid var(--_ink); outline-offset: 2px; }
.f-range input[aria-invalid="true"] { border: 2px solid color-mix(in srgb, #d3302f, var(--_ink) 30%); }
.f-error { margin: 0; color: color-mix(in srgb, #d3302f, var(--_ink) 40%); }
.f-line, .f-name, .f-range { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
@container (max-width: 560px) {
  .f-search { flex-basis: 100%; }
  .f-count { flex: 1 1 auto; }
  .f-row { grid-template-columns: minmax(0, 1fr); }
  .f-name { min-height: 0; }
}
`;
