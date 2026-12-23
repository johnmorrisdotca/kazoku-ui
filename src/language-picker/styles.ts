import { BASE_STYLES } from "../shared/base.ts";

export const STYLES = `${BASE_STYLES}
.opener svg { fill: none; }
#languages {
  box-sizing: border-box;
  width: min(24rem, calc(100% - 16px));
  max-height: min(80vh, 640px);
  padding: 12px;
  overflow: auto;
  border: 1px solid var(--_line);
  border-radius: 12px;
  background: var(--_surface);
  color: var(--_ink);
  box-shadow: 0 8px 28px rgb(0 0 0 / 18%);
}
.head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 12px; }
.head h2 { margin: 0; font-size: 1rem; overflow-wrap: anywhere; }
.head { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
#languages .group { display: grid; gap: 4px; }
#languages .group button {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  padding-block: 6px;
  text-align: start;
  white-space: normal;
  overflow-wrap: anywhere;
}
#languages .group button:not(:hover) { background: transparent; }
#languages .group button { border-color: transparent; }
#languages .group button[aria-pressed="true"] { background: color-mix(in srgb, var(--_surface), var(--_ink) 10%); }
`;
