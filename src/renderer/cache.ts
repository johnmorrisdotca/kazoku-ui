// Reference-counted shared assets. A geometry, material, texture or loaded model is created once per key and disposed when
// its last user releases it. Disposal waits briefly, so switching between views that use the same asset does not rebuild it. Nothing here depends on
// three.js; the `dispose` you pass frees the asset. A model that loads asynchronously is cached as its promise.

export interface Timers {
  set(callback: () => void, ms: number): unknown;
  clear(handle: unknown): void;
}

export interface AssetCacheOptions {
  /** Milliseconds an unused asset is kept before disposal (1000). 0 disposes immediately. */
  lingerMs?: number;
  timers?: Timers;
}

export interface AssetCacheStats {
  /** Cached assets, used or not. */
  entries: number;
  /** Total references to assets. */
  refs: number;
  /** Requests served from the cache. */
  hits: number;
  /** Requests that created the asset. */
  misses: number;
  /** Assets disposed. */
  disposed: number;
}

/** One view's assets: it acquires them through its scope and releases them all with one `release()`. */
export interface AssetScope {
  acquire<T>(key: string, make: () => T, dispose?: (value: T) => void): T;
  release(): void;
}

export interface AssetCache {
  /** The asset for `key`, created by `make` the first time. Each `acquire` needs a `release` of the same key (a scope does this for you). The `dispose` from the first call is used. */
  acquire<T>(key: string, make: () => T, dispose?: (value: T) => void): T;
  release(key: string): void;
  scope(): AssetScope;
  /** Disposes every asset immediately, used or not (when the page has finished with the renderer). */
  clear(): void;
  stats(): AssetCacheStats;
}

interface Entry {
  value: unknown;
  refs: number;
  dispose: ((value: never) => void) | undefined;
  timer: unknown;
}

const defaultTimers: Timers = { set: (callback, ms) => setTimeout(callback, ms), clear: (handle) => clearTimeout(handle as ReturnType<typeof setTimeout>) };

export function createAssetCache(options: AssetCacheOptions = {}): AssetCache {
  const lingerMs = options.lingerMs ?? 1000;
  const timers = options.timers ?? defaultTimers;
  const entries = new Map<string, Entry>();
  const counts = { hits: 0, misses: 0, disposed: 0 };

  const drop = (key: string): void => {
    const entry = entries.get(key);
    if (entry === undefined) return;
    entries.delete(key);
    if (entry.timer !== undefined) timers.clear(entry.timer);
    counts.disposed += 1;
    (entry.dispose as ((value: unknown) => void) | undefined)?.(entry.value);
  };

  const cache: AssetCache = {
    acquire(key, make, dispose) {
      const held = entries.get(key);
      if (held !== undefined) {
        counts.hits += 1;
        if (held.timer !== undefined) {
          timers.clear(held.timer);
          held.timer = undefined;
        }
        held.refs += 1;
        return held.value as never;
      }
      counts.misses += 1;
      const value = make();
      entries.set(key, { value, refs: 1, dispose: dispose as ((value: never) => void) | undefined, timer: undefined });
      return value;
    },
    release(key) {
      const entry = entries.get(key);
      if (entry === undefined || entry.refs === 0) return;
      entry.refs -= 1;
      if (entry.refs > 0) return;
      if (lingerMs > 0) entry.timer = timers.set(() => {
          if (entry.refs === 0) drop(key);
        }, lingerMs);
      else drop(key);
    },
    scope() {
      const taken: string[] = [];
      return {
        acquire(key, make, dispose) {
          const value = cache.acquire(key, make, dispose);
          taken.push(key);
          return value;
        },
        release() {
          for (const key of taken.splice(0)) cache.release(key);
        },
      };
    },
    clear() {
      for (const key of [...entries.keys()]) drop(key);
    },
    stats() {
      let refs = 0;
      for (const entry of entries.values()) refs += entry.refs;
      return { entries: entries.size, refs, ...counts };
    },
  };
  return cache;
}

/** Frees a loaded model's geometries, materials and textures, for use in a `dispose` that frees a whole scene. It is duck-typed, so it does not import three.js. */
export function disposeDeep(root: unknown): void {
  const seen = new Set<unknown>();
  const free = (thing: unknown): void => {
    if (typeof thing !== "object" || thing === null || seen.has(thing)) return;
    seen.add(thing);
    const object = thing as { dispose?: () => void; [key: string]: unknown };
    for (const value of Object.values(object)) {
      // Textures are material properties (map, normalMap, ...); `traverse` below visits the child objects.
      if (typeof value === "object" && value !== null && (value as { isTexture?: boolean }).isTexture === true) free(value);
    }
    object.dispose?.();
  };
  const visit = (node: unknown): void => {
    const object = node as { geometry?: unknown; material?: unknown };
    free(object.geometry);
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) free(material);
  };
  const walk = root as { traverse?: (callback: (node: unknown) => void) => void };
  if (typeof walk?.traverse === "function") walk.traverse(visit);
  else visit(root);
}
