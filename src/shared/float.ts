/** The list a button opens (`.float`), and its rows: the same size, padding and shadow as the React menu (`react.css`). A row is a button of the part, or a link or button the page put in it. */
export const FLOAT_STYLES = `
.float { z-index: 30; box-sizing: border-box; width: max-content; min-width: 11rem; max-height: min(70vh, 640px); overflow: auto; padding: 5px; border: 1px solid var(--_line); border-radius: calc(var(--_r) + 3px); background: var(--_surface); color: var(--_ink); font-size: 0.85rem; font-weight: 400; line-height: 1.4; box-shadow: 0 8px 28px rgb(0 0 0 / 22%); }
.float button, .float button[aria-pressed="true"] { width: 100%; justify-content: flex-start; padding: 0 10px; border: 0; border-radius: calc(var(--_r) - 2px); background: transparent; font-size: 0.85rem; font-weight: 500; }
.float button[aria-pressed="true"] { font-weight: 700; }
.float button:hover:not(:disabled), .float button[aria-pressed="true"]:hover:not(:disabled), .float button:focus-visible { background: color-mix(in srgb, var(--_ink) 9%, transparent); }
.float button:focus-visible { outline-offset: -2px; }
`;
