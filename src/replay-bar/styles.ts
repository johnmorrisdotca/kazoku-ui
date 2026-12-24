import { BASE_STYLES } from "../shared/base.ts";

// One row: play, back to the start, repeat, then the speed buttons. With `scrub`, the date slider gets its own line below them. Nothing is collapsed. On a narrow page the row wraps instead of scrolling sideways.
export const STYLES = `${BASE_STYLES}
:host([hidden]) { display: none; }
:host { display: flex; vertical-align: middle; }
.row { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.row { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
kazoku-time-scrubber { flex: 1 1 100%; }
`;
