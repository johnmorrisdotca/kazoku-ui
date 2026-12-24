// The panel's choices, without the element: the tabs, the sizes and the compact picker's list. Nothing here touches the DOM, so you can import it on a server.
import { EMBED_KINDS } from "./snippets.ts";

/** The sizes (pixels across) the size buttons offer by default. */
export const DEFAULT_SIZES: readonly number[] = [160, 240, 320, 480];

/** The initial size when the page does not set one, if it is among the sizes. */
export const DEFAULT_SIZE = 320;

/** The default tabs: the seven types of code. */
export const DEFAULT_KINDS: readonly string[] = EMBED_KINDS;

/** The URL parameters that store the panel's tab and size. */
export const KIND_ADDRESS_KEY = "embed";
export const SIZE_ADDRESS_KEY = "size";

/** The picker shows a search box when it has more than this many items. */
export const SEARCH_FROM = 12;

/**
 * One item in the compact picker: a planet, a jersey, a stadium.
 *
 * @example
 * ```ts
 * import { type PickItem } from "@johnmorrisdotca/kazoku-ui/embed-panel";
 *
 * const mars: PickItem = { id: "mars", label: "Mars", group: "Planets" };
 * console.log(mars.label);
 * ```
 */
export interface PickItem {
  /** The id that `value` returns. */
  id: string;
  /** The button text. */
  label: string;
  /** The item's group, shown as a filter chip above the list. Items with no group appear only under All. */
  group?: string;
  /** Extra search terms (another name, a country). */
  words?: string;
}

/** Parses tab ids from a string such as `html module react`: lower-cased, without duplicates, in order. Returns the default list if there are no valid ids. */
export function parseKinds(text: string | null | undefined, fallback: readonly string[] = DEFAULT_KINDS): string[] {
  const found = [...new Set((text ?? "").toLowerCase().split(/[\s,]+/).filter((id) => /^[a-z][a-z0-9-]*$/.test(id)))];
  return found.length > 0 ? found : [...fallback];
}

/** Parses sizes from a string such as `160 240 320`: whole numbers from 16 to 4096, without duplicates, smallest first. Returns the default sizes if there are no valid numbers. */
export function parseSizes(text: string | null | undefined, fallback: readonly number[] = DEFAULT_SIZES): number[] {
  const found = [...new Set((text ?? "").split(/[\s,]+/).map(Number).filter((n) => Number.isInteger(n) && n >= 16 && n <= 4096))].sort((a, b) => a - b);
  return found.length > 0 ? found : [...fallback];
}

/** Chooses a size: the requested one if it is in the list, else the nearest one to it. With no valid request, returns the size nearest `DEFAULT_SIZE`. */
export function nearestSize(wish: number | string | null | undefined, sizes: readonly number[]): number {
  const want = Number(wish);
  const aim = Number.isFinite(want) && wish !== null && wish !== undefined && String(wish).trim() !== "" ? want : DEFAULT_SIZE;
  let best = sizes[0] ?? DEFAULT_SIZE;
  for (const size of sizes) if (Math.abs(size - aim) < Math.abs(best - aim)) best = size;
  return best;
}

/** The unique groups in a list, in order of first appearance. */
export function groupsOf(items: readonly PickItem[]): string[] {
  return [...new Set(items.flatMap((item) => (item.group !== undefined && item.group !== "" ? [item.group] : [])))];
}

/** The items in `group` (all items if it is empty) whose label, id, group or words contain every word of `query`, ignoring case and accents. */
export function filterItems(items: readonly PickItem[], query = "", group = ""): PickItem[] {
  const fold = (text: string): string => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const needles = fold(query).split(/\s+/).filter((word) => word !== "");
  return items.filter((item) => {
    if (group !== "" && item.group !== group) return false;
    const hay = fold(`${item.label} ${item.id} ${item.group ?? ""} ${item.words ?? ""}`);
    return needles.every((word) => hay.includes(word));
  });
}
