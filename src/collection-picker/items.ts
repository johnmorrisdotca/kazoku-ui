// A collection's items and the order of the chosen ones. Nothing here touches the DOM, so it imports on a server.
// Search scans one prepared string per item and stops after `limit` hits, so it stays fast with seventeen thousand items.

export interface CollectionItem {
  /** The kind of item, in the page's own words (`body`, `place`). */
  kind: string;
  /** Stable id. The chosen list stores ids, in order. */
  id: string;
  /** The display name, in the user's language. */
  name: string;
  /** An optional group, also matched by search. */
  group?: string;
  /** Extra search words, besides the name, kind and id. */
  keywords?: readonly string[];
}

export interface IndexedItem {
  item: CollectionItem;
  hay: string;
}

/** The default number of suggestions for a query. */
export const SUGGEST_LIMIT = 8;

const fold = (text: string): string => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Builds one normalized search string per item, once, so it is not rebuilt at each keystroke. */
export function indexItems(items: readonly CollectionItem[]): IndexedItem[] {
  return items.map((item) => ({
    item,
    hay: fold([item.name, item.kind, item.id, item.group ?? "", ...(item.keywords ?? [])].join(" ")),
  }));
}

/**
 * The first `limit` items whose search string contains every word of `query`.
 * An empty query matches nothing, so an empty box does not list every item.
 */
export function searchItems(index: readonly IndexedItem[], query = "", limit = SUGGEST_LIMIT): CollectionItem[] {
  const needles = fold(query).split(/\s+/).filter((word) => word !== "");
  if (needles.length === 0 || limit <= 0) return [];
  const out: CollectionItem[] = [];
  for (const row of index) {
    if (!needles.every((word) => row.hay.includes(word))) continue;
    out.push(row.item);
    if (out.length >= limit) break;
  }
  return out;
}

/** Adds `id` at the end. An id already chosen stays where it is. */
export function addId(ids: readonly string[], id: string): string[] {
  return ids.includes(id) ? [...ids] : [...ids, id];
}

/** Removes `id`. An unknown id leaves the list unchanged. */
export function removeId(ids: readonly string[], id: string): string[] {
  return ids.filter((one) => one !== id);
}

/** Moves `id` by `by` positions. A missing id, or a move past either end, leaves the list unchanged. */
export function moveId(ids: readonly string[], id: string, by: number): string[] {
  const at = ids.indexOf(id);
  const next = at + by;
  if (at < 0 || next < 0 || next >= ids.length) return [...ids];
  const copy = [...ids];
  const [taken] = copy.splice(at, 1);
  copy.splice(next, 0, taken as string);
  return copy;
}
