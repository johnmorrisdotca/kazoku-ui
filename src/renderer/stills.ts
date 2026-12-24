// Stills are pictures of views, made once and shown while a view is not live. They are kept in a least-recently-used list with a byte limit, so
// hundreds of views keep only recently used pictures. An evicted picture is remade when its view next needs it.

export interface Still {
  /** An object URL (or any image URL) for an `<img>`. */
  url: string;
  width: number;
  height: number;
  /** Its decoded size in memory: width x height x 4. */
  bytes: number;
}

export interface StillCacheOptions {
  /** Maximum decoded bytes in the list (32 MB). The picture just added is always kept. */
  maxBytes?: number;
  /** Called for each evicted picture, to revoke its URL (`URL.revokeObjectURL` by default). */
  free?: (still: Still) => void;
  onEvict?: (key: string, still: Still) => void;
}

export interface StillCache {
  /** The picture for `key`, marked as recently used. */
  get(key: string): Still | undefined;
  set(key: string, still: Still): void;
  delete(key: string): void;
  clear(): void;
  readonly bytes: number;
  readonly size: number;
  keys(): string[];
}

export const STILL_BYTES = 32 * 1024 * 1024;

export function createStillCache(options: StillCacheOptions = {}): StillCache {
  const maxBytes = options.maxBytes ?? STILL_BYTES;
  const free = options.free ?? ((still: Still) => globalThis.URL?.revokeObjectURL?.(still.url));
  const list = new Map<string, Still>();
  let total = 0;

  const remove = (key: string): void => {
    const still = list.get(key);
    if (still === undefined) return;
    list.delete(key);
    total -= still.bytes;
    free(still);
    options.onEvict?.(key, still);
  };

  return {
    get(key) {
      const still = list.get(key);
      if (still === undefined) return undefined;
      list.delete(key);
      list.set(key, still);
      return still;
    },
    set(key, still) {
      remove(key);
      list.set(key, still);
      total += still.bytes;
      for (const old of [...list.keys()]) {
        if (total <= maxBytes || old === key) break;
        remove(old);
      }
    },
    delete: remove,
    clear() {
      for (const key of [...list.keys()]) remove(key);
    },
    get bytes() {
      return total;
    },
    get size() {
      return list.size;
    },
    keys: () => [...list.keys()],
  };
}
