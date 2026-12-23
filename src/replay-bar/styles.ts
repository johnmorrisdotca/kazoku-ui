import { BASE_STYLES } from "../shared/base.ts";

// One row: play, back to the start, repeat, then the speed buttons. With `scrub`, the date slider takes a line of its own under them. Nothing folds away. A narrow page wraps the row; it does not scroll the page sideways.
export const STYLES = `${BASE_STYLES}
:host([hidden]) { display: none; }
:host { display: flex; vertical-align: middle; }
.row { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.row { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
kazoku-time-scrubber { flex: 1 1 100%; }
button[aria-pressed="true"] { background: var(--_ink); color: var(--_surface); }
`;
