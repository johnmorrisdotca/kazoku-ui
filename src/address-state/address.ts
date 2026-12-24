// Stores choices in the page URL, with no element: read, write and watch the parameters of `?a=1&b=2` using `replaceState` (a choice adds no history entry).
// Every function that touches the page takes a `host` (`window` by default), so tests can pass a stand-in. Nothing touches the DOM until called.

/** A parameter value. `null` and `undefined` remove the parameter. */
export type AddressValue = string | number | null | undefined;

/** The parts of `window` that are used: the current location and a way to change it without adding a history entry. */
export interface AddressHost {
  location: { search: string; pathname: string; hash: string };
  history: { state: unknown; replaceState(state: unknown, unused: string, url: string): void };
  addEventListener?(type: "popstate", listener: () => void): void;
  removeEventListener?(type: "popstate", listener: () => void): void;
}

/** The parameters of a URL's search string. For a repeated parameter, the first value is used. */
export function readParams(search: string = globalThis.location?.search ?? ""): Record<string, string> {
  const found: Record<string, string> = {};
  for (const [key, value] of new URLSearchParams(search)) if (!Object.hasOwn(found, key)) found[key] = value;
  return found;
}

/** One parameter from a URL's search string, or `null`. */
export function readParam(key: string, search: string = globalThis.location?.search ?? ""): string | null {
  return new URLSearchParams(search).get(key);
}

/**
 * Applies `changes` to a search string. A value sets the parameter. `null`, `undefined` or the key's value in `defaults` removes it
 * (so default choices do not appear in the URL). Other parameters keep their order. Returns a string such as `?a=1`, or an empty string.
 */
export function applyParams(search: string, changes: Readonly<Record<string, AddressValue>>, defaults: Readonly<Record<string, string>> = {}): string {
  const query = new URLSearchParams(search);
  for (const [key, value] of Object.entries(changes)) {
    if (value === null || value === undefined || String(value) === defaults[key]) query.delete(key);
    else query.set(key, String(value));
  }
  return query.size > 0 ? `?${query}` : "";
}

export interface AddressWriterOptions {
  /** The delay in milliseconds before writing, so that many changes become one write: Safari blocks a page that changes its URL more than a hundred times in thirty seconds. 250 by default; 0 writes immediately. */
  delay?: number;
  host?: AddressHost;
}

export interface AddressWriter {
  /** Schedules the URL's search string to become `compute(current search string)`. Calls within the delay are combined into one write, using only the latest `compute`. */
  write(compute: (search: string) => string): void;
  /** Writes any pending change now. */
  flush(): void;
  /** Discards any pending change. */
  cancel(): void;
}

/** How long to wait after a failed write before trying again: Safari throws if a page changes its URL more than a hundred times in thirty seconds. */
const RETRY_MS = 1000;

/**
 * Creates a writer that updates the URL in place (`replaceState`), keeping the pathname and hash. If a write fails, the latest value is written a second later. If that fails too, the writer
 * logs a warning (only once) and gives up on that change. On a page that cannot change its URL (a sandboxed frame), nothing throws and the choices still work.
 */
export function createAddressWriter(options: AddressWriterOptions = {}): AddressWriter {
  return writerOf(options);
}

/** `createAddressWriter`, telling `written` when the address holds the latest value (after a retry, too), and `dropped` when it gives up. */
function writerOf(options: AddressWriterOptions, written?: () => void, dropped?: () => void): AddressWriter {
  const delay = options.delay ?? 250;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let latest: ((search: string) => string) | undefined;
  let retrying = false;
  let warned = false;
  const run = (): void => {
    const compute = latest;
    latest = undefined;
    if (compute === undefined) return;
    try {
      const host = options.host ?? (globalThis as unknown as AddressHost);
      const next = compute(host.location.search);
      if (next !== host.location.search) host.history.replaceState(host.history.state, "", `${host.location.pathname}${next}${host.location.hash}`);
      retrying = false;
      written?.();
    } catch {
      if (!retrying) {
        retrying = true;
        latest ??= compute;
        if (timer === undefined) {
          timer = globalThis.setTimeout(() => {
            timer = undefined;
            run();
          }, RETRY_MS);
        }
        return;
      }
      retrying = false;
      dropped?.();
      if (!warned) {
        warned = true;
        console.warn("The page would not change its address, so the latest choice is not in the link.");
      }
    }
  };
  const clear = (): void => {
    if (timer !== undefined) globalThis.clearTimeout(timer);
    timer = undefined;
  };
  return {
    write(compute) {
      latest = compute;
      if (delay <= 0) return run();
      if (timer !== undefined) return;
      timer = globalThis.setTimeout(() => {
        timer = undefined;
        run();
      }, delay);
    },
    flush() {
      clear();
      run();
    },
    cancel() {
      clear();
      latest = undefined;
    },
  };
}

/** The change passed to a subscriber. */
export interface AddressChange {
  key: string;
  /** The key's new value in the URL, or `null` if it is absent. */
  value: string | null;
  /** The previous value, or `null` if it was absent. */
  previous: string | null;
  /** `set` (a `set`, `setMany` or `remove` on a state of this page) or `navigation` (the user went back or forward to another URL). */
  source: "set" | "navigation";
}

export interface AddressStateOptions {
  /** Default values by key. A value equal to its default is left out of the URL, and `get` returns the default when the URL has no value. */
  defaults?: Readonly<Record<string, string>>;
  /** As for `createAddressWriter`. */
  delay?: number;
  host?: AddressHost;
}

export interface AddressState {
  /** The key's value, including any pending change; else its default, else `null`. */
  get(key: string): string | null;
  /** Whether the URL, after pending changes, has the key. */
  has(key: string): boolean;
  /** All parameters, including pending changes. */
  all(): Record<string, string>;
  /** Sets a key; `null`, `undefined` or the key's default removes it. Subscribers are notified immediately; the URL is written after the delay. */
  set(key: string, value: AddressValue): void;
  setMany(values: Readonly<Record<string, AddressValue>>): void;
  remove(key: string): void;
  /** Subscribes to URL changes made through any address state on this page, and to back and forward navigation. `keys` limits it to those keys. Returns an unsubscribe function. */
  subscribe(listener: (change: AddressChange) => void, keys?: readonly string[]): () => void;
  /** Writes any pending changes. */
  flush(): void;
  /** Writes any pending changes and stops listening for back and forward navigation. */
  destroy(): void;
}

type Listener = { run: (change: AddressChange) => void; keys: readonly string[] | undefined };
/** What the states of one page share: the subscribers, the last URL reported to them, and the single back-and-forward listener. */
interface Room {
  listeners: Set<Listener>;
  seen: Record<string, string>;
  onNavigation: () => void;
  attached: boolean;
}
const rooms = new WeakMap<object, Room>();

function roomOf(host: AddressHost): Room {
  let room = rooms.get(host);
  if (room === undefined) {
    const made: Room = {
      listeners: new Set(),
      seen: readParams(host.location.search),
      attached: false,
      onNavigation: () => {
        const now = readParams(host.location.search);
        const before = made.seen;
        made.seen = now;
        for (const key of new Set([...Object.keys(before), ...Object.keys(now)])) {
          const [value, previous] = [Object.hasOwn(now, key) ? (now[key] as string) : null, Object.hasOwn(before, key) ? (before[key] as string) : null];
          if (value !== previous) tell(made, { key, value, previous, source: "navigation" });
        }
      },
    };
    room = made;
    rooms.set(host, room);
  }
  return room;
}

function tell(room: Room, change: AddressChange): void {
  for (const listener of [...room.listeners]) if (listener.keys === undefined || listener.keys.includes(change.key)) listener.run(change);
}

export function createAddressState(options: AddressStateOptions = {}): AddressState {
  const host = options.host ?? (globalThis as unknown as AddressHost);
  const defaults = options.defaults ?? {};
  const room = roomOf(host);
  /** Changes not yet written: key and value, with `null` meaning remove. */
  const queue = new Map<string, string | null>();
  const mine = new Set<Listener>();
  // The queue keeps the choices until the address holds them or the write is given up, so a write that is tried again still has them.
  const writer = writerOf({ ...(options.delay !== undefined ? { delay: options.delay } : {}), host }, () => {
    queue.clear();
    room.seen = readParams(host.location.search);
  }, () => queue.clear());

  const held = (key: string): string | null => (queue.has(key) ? (queue.get(key) as string | null) : readParam(key, host.location.search));
  const fallback = (key: string): string | undefined => (Object.hasOwn(defaults, key) ? defaults[key] : undefined);
  const detach = (listener: Listener): void => {
    mine.delete(listener);
    room.listeners.delete(listener);
    if (room.listeners.size === 0 && room.attached) {
      host.removeEventListener?.("popstate", room.onNavigation);
      room.attached = false;
    }
  };

  const state: AddressState = {
    get: (key) => held(key) ?? fallback(key) ?? null,
    has: (key) => held(key) !== null,
    all() {
      const now: Record<string, string> = { ...readParams(host.location.search) };
      for (const [key, value] of queue) {
        if (value === null) delete now[key];
        else now[key] = value;
      }
      return now;
    },
    set: (key, value) => state.setMany({ [key]: value }),
    setMany(values) {
      const changes: AddressChange[] = [];
      for (const [key, raw] of Object.entries(values)) {
        const value = raw === null || raw === undefined || String(raw) === fallback(key) ? null : String(raw);
        const previous = held(key);
        queue.set(key, value);
        if (value !== previous) changes.push({ key, value, previous, source: "set" });
      }
      writer.write((search) => applyParams(search, Object.fromEntries(queue), defaults));
      for (const change of changes) tell(room, change);
    },
    remove: (key) => state.set(key, null),
    subscribe(run, keys) {
      const listener: Listener = { run, keys };
      mine.add(listener);
      room.listeners.add(listener);
      if (!room.attached) {
        room.attached = true;
        host.addEventListener?.("popstate", room.onNavigation);
      }
      return () => detach(listener);
    },
    flush: () => writer.flush(),
    destroy() {
      writer.flush();
      for (const listener of [...mine]) detach(listener);
    },
  };
  return state;
}
