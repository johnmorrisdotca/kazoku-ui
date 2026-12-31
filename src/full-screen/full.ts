// The full window without the element: the attributes, the smallest width and the CSS. Nothing here touches the DOM.

/** On the page's <html> while its part fills the window. */
export const FULL_ATTRIBUTE = "data-full";
/** On the part that fills the window, only while it does. */
export const FULL_PART_ATTRIBUTE = "data-full-part";
/** Below this width the page is one column already, so the button is hidden and the part goes back. */
export const FULL_MIN_WIDTH_PX = 901;

export interface FullCssOptions {
  /** The width of the choices beside the view. A third of the window, up to 416 px, by default. */
  side?: string;
}

/**
 * The CSS the element adds to the page. The part fills the window. In a `.kazoku-stage` the `.kazoku-view` has the height, and the `.kazoku-side` beside it scrolls by itself, with
 * room under it for the button.
 */
export function fullCss(options: FullCssOptions = {}): string {
  const side = options.side ?? "min(34%, 26rem)";
  const part = `[${FULL_PART_ATTRIBUTE}]`;
  const stage = `:is(.kazoku-stage${part}, ${part} .kazoku-stage)`;
  return `html[${FULL_ATTRIBUTE}] { overflow: hidden; }
${part} { position: fixed; inset: 0; z-index: 40; box-sizing: border-box; width: auto; max-width: none; height: 100dvh; max-height: none; margin: 0; padding: 12px; overflow: auto; background-color: var(--ground, var(--kazoku-surface, Canvas)); }
${stage} { display: grid; grid-template-columns: minmax(0, 1fr) ${side}; grid-template-rows: minmax(0, 1fr); gap: 12px; align-items: stretch; }
${part} .kazoku-stage { height: 100%; }
${stage} > .kazoku-view { width: auto; height: auto; max-height: none; min-height: 0; aspect-ratio: auto; }
${stage} > .kazoku-side { min-width: 0; height: auto; min-height: 0; max-height: none; overflow: auto; padding-bottom: 64px; }
`;
}
