// The types a page's source returns, and functions that plan what the box draws from them. Nothing here touches the DOM, so it can be imported on a server.
import type { RowIcon, SearchIcon } from "./icons.ts";
import { countPhrase, type SearchBoxWords } from "./words.ts";

/** An action on a row. A row has up to three. */
export interface SearchAction {
  /** What `kazoku-search-pick` reports in `detail.action`. */
  id: string;
  /** The action's name. It is the tooltip, and screen readers hear it with the row (`Favourite Mars`). It is the button's text when the action has no `icon`. */
  label: string;
  /** The button's icon: a built-in name (`star`, `show`, `go`, `dot`) or the page's own path data (`{ path: "M4 12h16" }`, on a 24 by 24 grid). When omitted, the button shows the label as text. */
  icon?: SearchIcon;
  /** Set to true or false to make this a toggle. The pick event then reports the new state. When omitted, it is a plain button. */
  pressed?: boolean;
  /** Set to true when the action is not available (a kind with nothing to do yet). It is dimmed and marked `aria-disabled`. Pressing Enter or clicking it does nothing and fires no event; for the first action, the same applies to clicking the row's text. The arrow keys still reach it, so a screen reader user hears why. */
  disabled?: boolean;
  /** Why the action is disabled, or what it does. Used as the button's tooltip and its description for screen readers. */
  title?: string;
}

/** One result. */
export interface SearchRow {
  /** A stable id, reported in the pick event. */
  id: string;
  /** The name shown to the user, in their language. The part that matches the query is highlighted. */
  label: string;
  /** A second line (a kind, a place, a figure). It is not highlighted. */
  detail?: string;
  /** A small picture before the name, drawn 20 px square: a built-in shape (`disc`, `ring`, `star`, `dot`, `square`) with an optional colour, path data, a few characters (a flag), or a picture URL. Rows without one keep the space so the names line up. */
  icon?: RowIcon;
  /** The preview for this row, or a function that returns it when the row is highlighted. When omitted, the box's `loadPreview` is used; without that, the pane shows only the row's name, icon and kind. Nothing is requested for a row that is not highlighted. */
  preview?: SearchPreview | SearchPreviewSource;
  /** Up to three actions. The first is the default, fired by Enter or a press on the row's text. When omitted, the row has one action, `open`. */
  actions?: readonly SearchAction[];
}

/** One fact in a preview: a label and its value, drawn as a term and its description. */
export interface SearchFact {
  label: string;
  value: string;
}

/** What the preview pane shows for one row. Everything is optional: an empty preview shows the row's name, icon and kind. */
export interface SearchPreview {
  /** The name, when it should differ from the row's `label` (a longer form). */
  title?: string;
  /** The kind, in the user's language. Defaults to the group's label. */
  kind?: string;
  /** A few facts as label and value, at most `MAX_FACTS` (8). Values are text, never markup. */
  facts?: readonly SearchFact[];
  /** A picture URL, loaded lazily when the preview is shown, into a box of fixed size so nothing around it moves. Must pass `isSafeImageUrl`. */
  picture?: string;
  /** What the picture shows, for a screen reader. When omitted, the picture is decorative. */
  pictureAlt?: string;
  /** A node the page creates (a canvas, a drawing), shown in the picture's box instead of `picture`. It is kept and reused when the row is highlighted again. */
  element?: Node;
}

/** Passed to a preview function with each call. */
export interface PreviewContext {
  /** Aborted if another row is highlighted before this preview is ready. Use it to cancel the request if you can; a late answer is ignored either way. */
  signal: AbortSignal;
  /** The id of the row's group. */
  group: string;
}

/** The page's preview function. It receives the row, the group and the signal, and returns a preview or a promise of one. `undefined` means there is nothing more to show. */
export type SearchPreviewSource = (row: SearchRow, context: PreviewContext) => Promise<SearchPreview | undefined> | SearchPreview | undefined;

/** The results of one kind. */
export interface SearchGroup {
  /** A stable id such as `stars` or `planets`. It is reported in the pick event, and passed to the source as `group` when the user narrows to this group. */
  id: string;
  /** The kind's name, in the user's language. */
  label: string;
  /** The total number of results of this kind, which may be more than the number of `rows`. */
  total: number;
  /** The rows to draw. The box draws the first few (`per-group`), or more in batches once narrowed. */
  rows: readonly SearchRow[];
}

/** Passed to the source with each call. */
export interface SearchContext {
  /** Aborted when a newer call replaces this one. Use it to cancel the request if you can; a late answer is ignored either way. */
  signal: AbortSignal;
  /** The id of the group the user narrowed to (with a chip or See all), or "" for every group. */
  group: string;
}

/**
 * The page's search function, which returns groups or a promise of them. When `group` is set, return as many rows as you can for that group (the box draws them in batches). Other groups
 * may be sent with `rows: []` and their `total`, so the chips keep their counts.
 */
export type SearchSource = (query: string, context: SearchContext) => Promise<readonly SearchGroup[]> | readonly SearchGroup[];

/** The `detail` of `kazoku-search-pick`. */
export interface SearchPickDetail {
  /** The row's id. */
  id: string;
  /** The id of the group the row is in. */
  group: string;
  /** The action's id. */
  action: string;
  /** The new state of a toggle action. Omitted for a plain button. */
  pressed?: boolean;
}

/** The most actions a row shows. */
export const MAX_ACTIONS = 3;

/**
 * The id of the action the box adds to a row on a narrow screen to open the preview. `kazoku-search-pick` never reports it.
 *
 * @example
 * box.addEventListener("kazoku-search-pick", (event) => console.log(event.detail.action !== PREVIEW_ACTION_ID)); // always true
 */
export const PREVIEW_ACTION_ID = "kazoku-preview";

/** One line of the list the box draws. */
export type PlanLine =
  | { type: "header"; group: SearchGroup; shown: number }
  | { type: "row"; group: SearchGroup; row: SearchRow }
  | { type: "all"; group: SearchGroup }
  | { type: "more"; group: SearchGroup; remaining: number };

/**
 * A row's actions: up to three of its own, or else the default `open`.
 *
 * @example
 * actionsOf({ id: "mars", label: "Mars" }).map((action) => action.id); // ["open"]
 */
export function actionsOf(row: SearchRow, openLabel = "Open"): SearchAction[] {
  const own = (row.actions ?? []).slice(0, MAX_ACTIONS);
  return own.length > 0 ? own : [{ id: "open", label: openLabel }];
}

/**
 * How many of a row's actions to draw on its line. `room` is the width available for actions (the row's width less the name's smallest share), `widths` is the width of each action,
 * `moreWidth` the width of the "more" button that holds the rest, and `gap` the space between buttons. All actions are shown if they fit; otherwise as many as leave room for "more",
 * and at least one. A single action is never put behind "more".
 *
 * @example
 * actionsFit(200, [30, 30, 30], 30, 4); // 3
 * actionsFit(100, [60, 40, 70], 30, 4); // 1
 */
export function actionsFit(room: number, widths: readonly number[], moreWidth: number, gap: number): number {
  if (widths.length <= 1) return widths.length;
  const need = (count: number): number => widths.slice(0, count).reduce((sum, w) => sum + w, 0) + gap * Math.max(0, count - 1);
  if (need(widths.length) <= room) return widths.length;
  for (let count = widths.length - 1; count >= 1; count -= 1) if (need(count) + gap + moreWidth <= room) return count;
  return 1;
}

/**
 * Whether an action is available. All are, unless the page set `disabled`.
 *
 * @example
 * isActionEnabled({ id: "go", label: "Go", disabled: true }); // false
 */
export const isActionEnabled = (action: SearchAction): boolean => action.disabled !== true;

/**
 * The polite announcement for a toggle change: the action, the row, then the new state (`Favourite Mars, on`).
 *
 * @example
 * toggleAnnouncement(WORDS.en, "Favourite", "Mars", true); // "Favourite Mars, on"
 */
export function toggleAnnouncement(words: SearchBoxWords, actionLabel: string, rowLabel: string, pressed: boolean): string {
  return `${actionLabel} ${rowLabel}${words.join}${pressed ? words.on : words.off}`;
}

/**
 * Plans the lines to draw for an answer. When not narrowed, each group gets a header, its first `perGroup` rows, and `See all` if it has more results than that. When narrowed
 * to one group, that group gets a header, its first `drawn` rows (`windowSize` by default) and `Show more` while rows remain. Groups with no rows are left out.
 *
 * @example
 * planLines([{ id: "stars", label: "Stars", total: 9, rows: [{ id: "a", label: "Vega" }] }], "", 3, 20).map((line) => line.type); // ["header", "row", "all"]
 */
export function planLines(groups: readonly SearchGroup[], narrowed: string, perGroup: number, windowSize: number, drawn = windowSize): PlanLine[] {
  const lines: PlanLine[] = [];
  for (const group of groups) {
    if (narrowed !== "" && group.id !== narrowed) continue;
    if (group.rows.length === 0) continue;
    if (narrowed === "") {
      const shown = group.rows.slice(0, Math.max(1, perGroup));
      lines.push({ type: "header", group, shown: shown.length });
      for (const row of shown) lines.push({ type: "row", group, row });
      if (group.total > shown.length) lines.push({ type: "all", group });
    } else {
      const shown = group.rows.slice(0, Math.max(1, drawn));
      lines.push({ type: "header", group, shown: shown.length });
      for (const row of shown) lines.push({ type: "row", group, row });
      if (group.rows.length > shown.length) lines.push({ type: "more", group, remaining: group.rows.length - shown.length });
    }
  }
  return lines;
}

/**
 * The chips for an answer: every group with results, in the source's order.
 *
 * @example
 * chipsOf([{ id: "stars", label: "Stars", total: 9, rows: [] }]); // [{ id: "stars", label: "Stars", total: 9 }]
 */
export function chipsOf(groups: readonly SearchGroup[]): Array<{ id: string; label: string; total: number }> {
  return groups.filter((group) => group.total > 0 || group.rows.length > 0).map((group) => ({ id: group.id, label: group.label, total: Math.max(group.total, group.rows.length) }));
}

/**
 * The polite announcement when an answer arrives: the total, then each kind and its count. With no results it is the `empty` message.
 *
 * @example
 * announcement(WORDS.en, [{ id: "stars", label: "Stars", total: 9, rows: [] }]); // "9 results: Stars 9"
 */
export function announcement(words: SearchBoxWords, groups: readonly SearchGroup[]): string {
  const chips = chipsOf(groups);
  if (chips.length === 0) return words.empty;
  const total = chips.reduce((sum, chip) => sum + chip.total, 0);
  const kinds = chips.map((chip) => words.kindCount.replace("{label}", chip.label).replace("{n}", String(chip.total))).join(words.join);
  return words.announce.replace("{count}", countPhrase(words, total)).replace("{kinds}", kinds);
}

/**
 * The next index in a list of `count` rows. Moving past either end gives -1 (the input), and moving from -1 goes to the first row (down) or the last (up).
 *
 * @example
 * stepIndex(-1, 3, 1); // 0, down from the box
 * stepIndex(2, 3, 1); // -1, down from the last row is the box
 */
export function stepIndex(current: number, count: number, step: 1 | -1): number {
  if (count <= 0) return -1;
  if (current < 0) return step === 1 ? 0 : count - 1;
  const next = current + step;
  if (next < 0 || next >= count) return -1;
  return next;
}
