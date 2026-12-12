// The favourites store: the list, kept in the browser first, with export and import, and a place for the page to say how it syncs. The part never sends anything anywhere itself.
import { localStore } from "../shared/store.ts";
import { DEFAULT_STORE_KEY, type Favourite, type FavouriteInput, filterFavourites, mergeFavourites, parseFavourites, stringifyFavourites, visibleFavourites } from "./model.ts";

/** How a page saves the list to an account. `pull` returns what the account holds, `push` gets the merged list (removed ones included). The store calls them only from `sync()`. */
export interface SyncAdapter {
  pull(): Promise<readonly Favourite[]>;
  push(items: readonly Favourite[]): Promise<void>;
}

export type FavouriteChange = { reason: "add" | "remove" | "note" | "clear" | "import" | "sync" | "storage"; id?: string };

export interface FavouritesStore {
  readonly key: string;
  /** What to show: not removed, newest first. */
  list(): Favourite[];
  /** Everything held, removed ones too, which is what a sync sends. */
  all(): Favourite[];
  has(id: string): boolean;
  get(id: string): Favourite | undefined;
  add(input: FavouriteInput): Favourite;
  remove(id: string): void;
  /** Add it, or remove it when it is there. Returns whether it is a favourite now. */
  toggle(input: FavouriteInput): boolean;
  setNote(id: string, note: string): void;
  clear(): void;
  /** The list as JSON: `{ version: 1, items }`, without removed ones. */
  exportJson(): string;
  /** Take a list from JSON. `merge` (the default) keeps what is held and takes what is newer; `replace` is the file alone. Returns how many favourites the file had; 0 for text that is not a favourites file. */
  importJson(json: string, mode?: "merge" | "replace"): number;
  filter(query: string): Favourite[];
  subscribe(listener: (change: FavouriteChange) => void): () => void;
  /** Read the browser's copy again (another tab changed it). */
  reload(): void;
  setSync(adapter: SyncAdapter | undefined): void;
  /** Pull, merge by the later change, keep the result here and push it. Resolves to how many favourites there are then. Rejects with the adapter's own error, and keeps the list as it was. */
  sync(): Promise<number>;
}

export interface FavouritesOptions {
  /** The localStorage key. `kazoku-favourites` by default; a package may keep its own list. */
  key?: string;
  /** Where the browser's copy lives; `localStorage` by default. A page that cannot keep it still works for the visit. */
  storage?: Pick<Storage, "getItem" | "setItem"> | undefined;
  now?: () => string;
}

/** A store on its own: one per call. Elements use `favouritesFor`, which shares one for each key. */
export function createFavourites(options: FavouritesOptions = {}): FavouritesStore {
  const key = options.key?.trim() || DEFAULT_STORE_KEY;
  const now = options.now ?? (() => new Date().toISOString());
  const where = (): Pick<Storage, "getItem" | "setItem"> | undefined => ("storage" in options ? options.storage : localStore());
  const listeners = new Set<(change: FavouriteChange) => void>();
  let held: Favourite[] = [];
  let adapter: SyncAdapter | undefined;

  const read = (): Favourite[] => {
    try {
      return parseFavourites(where()?.getItem(key) ?? null, now());
    } catch {
      return [];
    }
  };
  const tell = (change: FavouriteChange): void => {
    for (const listener of [...listeners]) listener(change);
  };
  const keep = (): void => {
    try {
      where()?.setItem(key, stringifyFavourites(held));
    } catch {
      /* not kept; the list still holds for this visit */
    }
  };
  held = read();

  const store: FavouritesStore = {
    key,
    list: () => visibleFavourites(held),
    all: () => [...held],
    has: (id) => held.some((one) => one.id === id && one.removed !== true),
    get: (id) => held.find((one) => one.id === id && one.removed !== true),
    add(input) {
      const at = now();
      const before = held.find((one) => one.id === input.id);
      const one: Favourite = {
        id: input.id.trim(),
        kind: input.kind?.trim() || input.id.split(":")[1] || "",
        title: input.title.trim(),
        titleJa: input.titleJa?.trim() ?? before?.titleJa ?? "",
        href: input.href?.trim() ?? before?.href ?? "",
        note: input.note ?? (before?.removed === true ? "" : before?.note) ?? "",
        added: before !== undefined && before.removed !== true ? before.added : at,
        updated: at,
      };
      held = [...held.filter((entry) => entry.id !== one.id), one];
      keep();
      tell({ reason: "add", id: one.id });
      return one;
    },
    remove(id) {
      const have = held.find((one) => one.id === id && one.removed !== true);
      if (have === undefined) return;
      held = held.map((one) => (one.id === id ? { ...one, removed: true, note: "", updated: now() } : one));
      keep();
      tell({ reason: "remove", id });
    },
    toggle(input) {
      if (store.has(input.id)) {
        store.remove(input.id);
        return false;
      }
      store.add(input);
      return true;
    },
    setNote(id, note) {
      if (!store.has(id)) return;
      held = held.map((one) => (one.id === id ? { ...one, note, updated: now() } : one));
      keep();
      tell({ reason: "note", id });
    },
    clear() {
      if (store.list().length === 0) return;
      const at = now();
      held = held.map((one) => (one.removed === true ? one : { ...one, removed: true, note: "", updated: at }));
      keep();
      tell({ reason: "clear" });
    },
    exportJson: () => stringifyFavourites(store.list().sort((a, b) => a.id.localeCompare(b.id))),
    importJson(json, mode = "merge") {
      const items = parseFavourites(json, now()).filter((one) => one.removed !== true);
      if (items.length === 0) return 0;
      const at = now();
      const next = new Map(held.map((one) => [one.id, one]));
      // A file is the reader's own asking: it brings back what was removed here, and where both hold the same favourite the later change wins. `replace` makes the file the whole list.
      for (const one of items) {
        const have = next.get(one.id);
        if (have === undefined || have.removed === true || mode === "replace") next.set(one.id, { ...one, updated: at });
        else if (Date.parse(one.updated) > Date.parse(have.updated)) next.set(one.id, one);
      }
      if (mode === "replace") for (const one of held) if (one.removed !== true && !items.some((entry) => entry.id === one.id)) next.set(one.id, { ...one, removed: true, note: "", updated: at });
      held = [...next.values()];
      keep();
      tell({ reason: "import" });
      return items.length;
    },
    filter: (query) => filterFavourites(store.list(), query),
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    reload() {
      held = read();
      tell({ reason: "storage" });
    },
    setSync(next) {
      adapter = next;
    },
    async sync() {
      if (adapter === undefined) return store.list().length;
      const remote = await adapter.pull();
      const merged = mergeFavourites(held, parseFavourites(stringifyFavourites([...remote])));
      await adapter.push(merged);
      held = merged;
      keep();
      tell({ reason: "sync" });
      return store.list().length;
    },
  };
  return store;
}

const shared = new Map<string, FavouritesStore>();
let watching = false;

/** The one store for a key, shared by every button and panel of the page; another tab's change reaches it too. */
export function favouritesFor(key: string = DEFAULT_STORE_KEY): FavouritesStore {
  const name = key.trim() || DEFAULT_STORE_KEY;
  let one = shared.get(name);
  if (one === undefined) {
    one = createFavourites({ key: name });
    shared.set(name, one);
  }
  if (!watching && typeof globalThis.addEventListener === "function") {
    watching = true;
    globalThis.addEventListener("storage", (event) => {
      const changed = (event as StorageEvent).key;
      if (changed === null) for (const each of shared.values()) each.reload();
      else shared.get(changed)?.reload();
    });
  }
  return one;
}
