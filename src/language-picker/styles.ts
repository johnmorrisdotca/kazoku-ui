import { BASE_STYLES } from "../shared/base.ts";

// The list opens like the Menu's panel: under its button, or as a sheet from the bottom on a phone. The element sets the three lengths.
export const STYLES = `${BASE_STYLES}
.opener svg { fill: none; }
#languages {
  box-sizing: border-box;
  position: absolute;
  inset: var(--_top, 64px) clamp(8px, var(--_right, 8px), calc(100% - 8px - min(24rem, 100% - 16px))) auto auto;
  margin: 0;
  width: min(24rem, calc(100% - 16px));
  max-height: min(var(--_room, 80vh), 640px);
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
    max-height: 80vh;
    border-radius: 16px 16px 0 0;
    padding-bottom: max(12px, env(safe-area-inset-bottom));
  }
}
`;
