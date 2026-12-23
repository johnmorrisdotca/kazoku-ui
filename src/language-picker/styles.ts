import { BASE_STYLES } from "../shared/base.ts";

export const STYLES = `${BASE_STYLES}
.opener svg { fill: none; }
#languages {
  position: absolute;
  inset: auto;
  margin: 0;
  box-sizing: border-box;
  width: min(24rem, calc(100vw - 16px));
  max-height: min(70vh, 640px);
  padding: 12px;
  overflow: auto;
  border: 1px solid var(--_line);
  border-radius: 12px;
  background: var(--_surface);
  color: var(--_ink);
  box-shadow: 0 8px 28px rgb(0 0 0 / 18%);
}
.head { margin-bottom: 12px; }
.head h2 { margin: 0; font-size: 1rem; overflow-wrap: anywhere; }
.head { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
#languages .group { display: grid; gap: 4px; }
.close { display: flex; margin: 12px 0 0 auto; }
#languages .group button {
  display: grid;
  justify-content: start;
  gap: 2px;
  padding-block: 6px;
  text-align: start;
  white-space: normal;
  overflow-wrap: anywhere;
}
#languages .group button:not(:hover) { background: transparent; }
#languages .group button { border-color: transparent; }
#languages .group button[aria-pressed="true"] { background: color-mix(in srgb, var(--_surface), var(--_ink) 10%); }
#languages .english { color: color-mix(in srgb, var(--_ink), var(--_surface) 25%); font-size: 0.8rem; font-weight: 500; }
@media (max-width: 700px) {
  #languages {
    position: fixed;
    inset: auto 0 0;
    width: auto;
    max-width: none;
    max-height: 80vh;
    border-radius: 16px 16px 0 0;
    padding-bottom: max(12px, env(safe-area-inset-bottom));
  }
}
`;
