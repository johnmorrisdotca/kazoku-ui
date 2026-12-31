// Kazoku UI 家族: the family's shared interface parts. Each has its own subpath, so a page loads only what it uses.
/** The subpaths of the parts, in the order they were added. */
export const PARTS = ["view-controls", "theme-switch", "language-picker", "address-state", "save-image", "speed-buttons", "embed-panel", "renderer", "testing", "replay-bar", "options-window", "print", "wide-layout", "full-screen", "detail-view", "page-frame", "interface", "clock", "pan-zoom", "stack-layout", "scene", "body-label", "collection-picker", "menu", "search-box", "time-scrubber", "recent-searches", "ruby", "choice-buttons", "filter-bar", "favourites"] as const;
export type Part = (typeof PARTS)[number];
