// The detail view without the element: tab and item keyboard movement, the subject's size as the page scrolls on a phone, and the CSS custom properties the page uses to size its drawing. Nothing here touches the DOM.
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

/** A tab's settings, read from `data-tab`, `data-label`, `data-label-ja` and `data-off` on a child with `slot="tab"`. */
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

/** The tabs for a page's panels, in order, in the user's language. Panels marked off or without a name are skipped. */
export function tabsOf(panels: readonly TabSource[], language: Language): TabInfo[] {
  const tabs: TabInfo[] = [];
  for (const panel of panels) {
    const id = panel.tab || panel.id || "";
    if (id === "" || panel.off === true) continue;
    tabs.push({ id, label: (language === "ja" ? panel.labelJa : undefined) || panel.label || id });
  }
  return tabs;
}

/** The tab to show: the requested one if it exists, else the first. */
export const chooseTab = (ids: readonly string[], wanted: string | null | undefined): string | undefined => (wanted != null && ids.includes(wanted) ? wanted : ids[0]);

/** The tab a key moves to (←, →, Home and End; arrows wrap around), or undefined for any other key. */
export function nextTab(ids: readonly string[], current: string | undefined, key: string): string | undefined {
  if (ids.length === 0) return undefined;
  const at = Math.max(0, current === undefined ? 0 : ids.indexOf(current));
  if (key === "ArrowRight") return ids[(at + 1) % ids.length];
  if (key === "ArrowLeft") return ids[(at + ids.length - 1) % ids.length];
  if (key === "Home") return ids[0];
  if (key === "End") return ids[ids.length - 1];
  return undefined;
}

/** The direction a key steps between items: -1 for ← and 1 for →, if there is an item that way; otherwise undefined. */
export function stepOf(key: string, has: { previous: boolean; next: boolean }): -1 | 1 | undefined {
  if (key === "ArrowLeft" && has.previous) return -1;
  if (key === "ArrowRight" && has.next) return 1;
  return undefined;
}

/** Whether a key press should be left to the focused control (a field, slider or menu) and not handled by the view. */
export function keepsKey(target: { closest?: (selector: string) => unknown } | null, event: { ctrlKey?: boolean; metaKey?: boolean; altKey?: boolean; shiftKey?: boolean }): boolean {
  if (event.ctrlKey === true || event.metaKey === true || event.altKey === true || event.shiftKey === true) return true;
  if (target === null || typeof target.closest !== "function") return false;
  return target.closest("input, textarea, select, [contenteditable]:not([contenteditable='false']), [role='slider'], [role='tab']") !== null;
}

/** The subject's size on a phone as the page scrolls. It is `full` at the top, shrinks one pixel for each pixel scrolled, and stops at `small`. */
export function subjectSize(full: number, small: number, scrolled: number): number {
  const least = Math.min(small, full);
  return Math.min(full, Math.max(least, full - Math.max(0, scrolled)));
}

/** The side of the largest square in a box, with `padding` on every side; never below zero. */
export const squareIn = (width: number, height: number, padding = 0): number => Math.max(0, Math.floor(Math.min(width, height) - 2 * padding));
