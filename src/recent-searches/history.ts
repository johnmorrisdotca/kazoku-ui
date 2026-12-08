export const DEFAULT_MAX = 10;

/** Read a positive integer limit, or use the default. */
export function parseMax(value: string | null): number {
  const max = Number(value);
  return Number.isSafeInteger(max) && max > 0 ? max : DEFAULT_MAX;
}

const keyOf = (text: string): string => text.trim().normalize("NFKC").toLowerCase();

/** Read a stored JSON array, dropping invalid, empty and duplicate entries. */
export function parseHistory(value: string | null, max = DEFAULT_MAX): string[] {
  if (!value) return [];
  let stored: unknown;
  try {
    stored = JSON.parse(value);
  } catch {
    return [];
  }
  if (!Array.isArray(stored)) return [];

  const items: string[] = [];
  const seen = new Set<string>();
  for (const item of stored) {
    if (items.length >= max) break;
    if (typeof item !== "string") continue;
    const key = keyOf(item);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    items.push(item.trim());
  }
  return items;
}

/** Move a query to the front, keeping the latest spelling and at most `max` entries. */
export function rememberSearch(items: readonly string[], text: string, max = DEFAULT_MAX): string[] {
  const query = text.trim();
  return (query ? [query, ...removeSearch(items, query)] : items).slice(0, max);
}

/** Remove every spelling of a query with the same case- and width-insensitive key. */
export function removeSearch(items: readonly string[], text: string): string[] {
  const key = keyOf(text);
  return items.filter((item) => keyOf(item) !== key);
}

/** Keep matching queries in their existing order. An empty query matches every entry. */
export function filterSearches(items: readonly string[], text: string): string[] {
  const key = keyOf(text);
  return items.filter((item) => keyOf(item).includes(key));
}
