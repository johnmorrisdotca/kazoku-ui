// The detail view without the element: which tab a key moves to, which item a key steps to, how big the subject is while a phone's page scrolls, and the CSS custom properties the page sizes its drawing by. Nothing here touches the DOM.
import type { Language } from "../shared/language.ts";

export const EVENT_CLOSE = "kazoku-detailclose";
export const EVENT_STEP = "kazoku-detailstep";
export const EVENT_TAB = "kazoku-detailtab";
export const EVENT_CHANGE = "kazoku-detailchange";
export const TAG = "kazoku-detail-view";

/** The width at and below which the view is one column, with the subject on top. */
export const PHONE_MAX_WIDTH_PX = 800;
/** The subject's size on a phone once the page has scrolled it up into the header. */
export const COLLAPSED_PX = 72;

/** The custom properties the element sets on itself, in pixels: the box the subject may fill, and the largest square in it. */
export const SUBJECT_PROPERTIES = { width: "--kazoku-subject-width", height: "--kazoku-subject-height", size: "--kazoku-subject-size" } as const;

/** What the page tells the element about each tab, with `data-tab`, `data-label`, `data-label-ja` and `data-off` on a child with `slot="tab"`. */
export interface TabInfo {
  id: string;
  label: string;
}

export interface TabSource {
  tab?: string | undefined;
  id?: string | undefined;
  label?: string | undefined;
  labelJa?: string | undefined;
  off?: boolean | undefined;
}

/** The tabs a page's panels give, in order, in the reader's language; a panel marked off, or with no name, gives none. */
export function tabsOf(panels: readonly TabSource[], language: Language): TabInfo[] {
  const tabs: TabInfo[] = [];
  for (const panel of panels) {
    const id = panel.tab || panel.id || "";
    if (id === "" || panel.off === true) continue;
    tabs.push({ id, label: (language === "ja" ? panel.labelJa : undefined) || panel.label || id });
  }
  return tabs;
}

/** The tab that is shown: the one asked for if there is one, else the first. */
export const chooseTab = (ids: readonly string[], wanted: string | null | undefined): string | undefined => (wanted != null && ids.includes(wanted) ? wanted : ids[0]);

/** The tab a key moves to (←, →, Home, End; it wraps), or undefined for any other key. */
export function nextTab(ids: readonly string[], current: string | undefined, key: string): string | undefined {
  if (ids.length === 0) return undefined;
  const at = Math.max(0, current === undefined ? 0 : ids.indexOf(current));
  if (key === "ArrowRight") return ids[(at + 1) % ids.length];
  if (key === "ArrowLeft") return ids[(at + ids.length - 1) % ids.length];
  if (key === "Home") return ids[0];
  if (key === "End") return ids[ids.length - 1];
  return undefined;
}

/** The direction a key steps the item: -1 for ←, 1 for →, only if the page has an item that way; undefined otherwise. */
export function stepOf(key: string, has: { previous: boolean; next: boolean }): -1 | 1 | undefined {
  if (key === "ArrowLeft" && has.previous) return -1;
  if (key === "ArrowRight" && has.next) return 1;
  return undefined;
}

/** Whether a key press belongs to what has the focus (a field, a slider, a menu), and not to the view. */
export function keepsKey(target: { closest?: (selector: string) => unknown } | null, event: { ctrlKey?: boolean; metaKey?: boolean; altKey?: boolean; shiftKey?: boolean }): boolean {
  if (event.ctrlKey === true || event.metaKey === true || event.altKey === true || event.shiftKey === true) return true;
  if (target === null || typeof target.closest !== "function") return false;
  return target.closest("input, textarea, select, [contenteditable]:not([contenteditable='false']), [role='slider'], [role='tab']") !== null;
}

/** The size of the subject on a phone as the page scrolls: all of `full` at the top, `small` once `scrolled` has gone `full - small`, and in between the same pixels the page has gone up. */
export function subjectSize(full: number, small: number, scrolled: number): number {
  const least = Math.min(small, full);
  return Math.min(full, Math.max(least, full - Math.max(0, scrolled)));
}

/** The largest square in a box, less `padding` on every side; never below zero. */
export const squareIn = (width: number, height: number, padding = 0): number => Math.max(0, Math.floor(Math.min(width, height) - 2 * padding));
