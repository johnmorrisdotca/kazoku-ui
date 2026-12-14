// The favourites: what one is, the id a package gives it, and the pure steps on a list of them. No DOM and no storage; the store and the elements use these.
import type { Language } from "../shared/language.ts";

/** One saved thing. `id` is namespaced by package, `wakusei:body:mars`. A removed one stays in the list with `removed` set, so a sync can tell "removed here" from "never had it". */
export interface Favourite {
  id: string;
  /** The group it is listed under: `body`, `star`, `place`. */
  kind: string;
  title: string;
  titleJa: string;
  /** Where it opens: a link back to the right view of the demo. */
  href: string;
  note: string;
  /** When it was saved, an ISO time. */
  added: string;
  /** The last change to it, an ISO time; a sync keeps the later of two. */
  updated: string;
  removed?: boolean;
}

/** What a page gives to save one. `added`, `updated` and `note` are the store's. */
export interface FavouriteInput {
  id: string;
  kind?: string;
  title: string;
  titleJa?: string;
  href?: string;
  note?: string;
}

/** What is stored and exported. */
export interface FavouritesFile {
  version: 1;
  items: Favourite[];
}

export const FILE_VERSION = 1;
export const DEFAULT_STORE_KEY = "kazoku-favourites";

/** The id of a favourite: the package, the kind and a key, joined by colons (`favouriteId("hoshi", "star", "HR2491")` is `hoshi:star:HR2491`). */
export const favouriteId = (pkg: string, kind: string, key: string | number): string => [pkg, kind, String(key)].map((part) => part.trim()).join(":");

const text = (value: unknown): string => (typeof value === "string" ? value : "");
const time = (value: unknown, fallback: string): string => (typeof value === "string" && Number.isFinite(Date.parse(value)) ? value : fallback);

/** One entry read from stored or imported data, or `undefined` when it has no id or no title. Nothing is trusted: every field is a string or taken as empty. */
export function readFavourite(value: unknown, now: string): Favourite | undefined {
  if (value === null || typeof value !== "object") return undefined;
  const one = value as Record<string, unknown>;
  const id = text(one.id).trim();
  const title = text(one.title).trim();
  if (id === "" || (title === "" && one.removed !== true)) return undefined;
  const added = time(one.added, now);
  const entry: Favourite = { id, kind: text(one.kind).trim() || id.split(":")[1] || "", title, titleJa: text(one.titleJa).trim(), href: text(one.href).trim(), note: text(one.note), added, updated: time(one.updated, added) };
  if (one.removed === true) entry.removed = true;
  return entry;
}

/** The list in stored or exported JSON (`{ version, items }`, or a bare array), without what is invalid or repeated. A later copy of an id replaces an earlier one. Anything unreadable is an empty list. */
export function parseFavourites(json: string | null | undefined, now = new Date().toISOString()): Favourite[] {
  if (!json) return [];
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    return [];
  }
  const items = Array.isArray(data) ? data : data !== null && typeof data === "object" ? (data as { items?: unknown }).items : undefined;
  if (!Array.isArray(items)) return [];
  const byId = new Map<string, Favourite>();
  for (const one of items) {
    const entry = readFavourite(one, now);
    if (entry !== undefined) byId.set(entry.id, entry);
  }
  return [...byId.values()];
}

/** The list as JSON, with its version. */
export const stringifyFavourites = (items: readonly Favourite[]): string => JSON.stringify({ version: FILE_VERSION, items: [...items] } satisfies FavouritesFile, null, 2);

/** Two lists in one: by id, the one changed later wins (the local one when the times are equal), so a removal made later than a save stays removed. */
export function mergeFavourites(local: readonly Favourite[], remote: readonly Favourite[]): Favourite[] {
  const byId = new Map(local.map((one) => [one.id, one]));
  for (const one of remote) {
    const have = byId.get(one.id);
    if (have === undefined || Date.parse(one.updated) > Date.parse(have.updated)) byId.set(one.id, one);
  }
  return [...byId.values()];
}

/** The ones to show: not removed, newest saved first. */
export const visibleFavourites = (items: readonly Favourite[]): Favourite[] => items.filter((one) => one.removed !== true).sort((a, b) => Date.parse(b.added) - Date.parse(a.added) || a.id.localeCompare(b.id));

const keyOf = (value: string): string => value.trim().normalize("NFKC").toLowerCase();

/** The ones whose title (either language), kind or note holds the words typed, every word. An empty query keeps all. */
export function filterFavourites(items: readonly Favourite[], query: string): Favourite[] {
  const words = keyOf(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [...items];
  return items.filter((one) => {
    const hay = keyOf(`${one.title} ${one.titleJa} ${one.kind} ${one.note}`);
    return words.every((word) => hay.includes(word));
  });
}

/** The ones in groups by kind, in the order the kinds first appear. */
export function groupByKind(items: readonly Favourite[]): { kind: string; items: Favourite[] }[] {
  const groups = new Map<string, Favourite[]>();
  for (const one of items) groups.set(one.kind, [...(groups.get(one.kind) ?? []), one]);
  return [...groups].map(([kind, list]) => ({ kind, items: list }));
}

/** The title to show in a language: the Japanese one when asked for and there is one. */
export const titleIn = (one: Pick<Favourite, "title" | "titleJa">, language: Language): string => (language === "ja" && one.titleJa !== "" ? one.titleJa : one.title) || one.title;

/** A link that is safe to put on a page: http, https or a relative address; anything else is empty. */
export function safeLink(href: string): string {
  const value = href.trim();
  if (value === "") return "";
  return /^[a-z][a-z0-9+.-]*:/i.test(value) && !/^https?:/i.test(value) ? "" : value;
}
