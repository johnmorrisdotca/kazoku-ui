// "Did you mean" for the picker, loaded when a search is empty. The words are the items' own names and keywords.
import { didYouMean } from "../shared/did-you-mean.ts";
import { searchItems, type IndexedItem } from "./items.ts";

/** A search close to `query` that does find an item, or `undefined`. */
export function suggestFor(index: readonly IndexedItem[], query: string): string | undefined {
  const words = index.flatMap(({ item }) => [item.name, ...item.name.split(/\s+/), ...(item.keywords ?? [])]);
  const next = didYouMean(query, words);
  return next !== undefined && searchItems(index, next, 1).length > 0 ? next : undefined;
}
