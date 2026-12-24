// Loads the preview of the highlighted row, one at a time, and never for any other row. Nothing here touches the DOM, so it runs on a server, and a test can control its timers.
import type { SearchPreview, SearchPreviewSource, SearchRow } from "./model.ts";
import { sanitizePreview } from "./preview-view.ts";
import type { SearchTimers } from "./runner.ts";

/** What the loader reports about a row: the cache key it was highlighted with, the row and its group's id. */
export interface PreviewTarget {
  key: string;
  row: SearchRow;
  group: string;
}

export interface PreviewLoaderOptions {
  /** The page's function for rows that carry no preview of their own, read at each call so a page can replace it. */
  fallback: () => SearchPreviewSource | undefined;
  /** Delay in ms after a row is highlighted before its preview is requested. Arrowing through rows requests none of the rows passed. */
  debounceMs: number;
  /** How long a request may take before `onStale` is called, in ms, so the pane can show that its content is the previous row's. */
  staleMs: number;
  /** The maximum number of cached previews. The least recently used is removed first. */
  cacheSize: number;
  /** Called with the preview to draw: from the cache, from the row, or from the function. `preview` is `undefined` if there is nothing more to show or the request failed (`failed`). Never called with an older row's answer. */
  onShow: (target: PreviewTarget, preview: SearchPreview | undefined, failed: boolean) => void;
  /** Called when a request is made, so the pane can show that it is loading. */
  onWait?: (target: PreviewTarget) => void;
  /** Called when the request is still pending after `staleMs`. */
  onStale?: (target: PreviewTarget) => void;
  /** Defaults to `setTimeout` and `clearTimeout`. */
  timers?: SearchTimers;
}

/** What `createPreviewLoader` returns. */
export interface PreviewLoader {
  /** Call when this row is highlighted. Shows its preview at once if the row or the cache has it, otherwise requests it after the delay. Repeating the same row does nothing. */
  highlight(key: string, row: SearchRow, group: string): void;
  /** Cancels the waiting request and aborts the one in flight; neither is shown. The cache is kept. */
  cancel(): void;
  /** Cancels, and clears the cache (the page's data or language changed). */
  clear(): void;
  /** How many times the page's function was called. A test aid. */
  readonly calls: number;
  /** How many previews are kept. */
  readonly size: number;
}

const realTimers: SearchTimers = { set: (run, ms) => setTimeout(run, ms), clear: (handle) => clearTimeout(handle as ReturnType<typeof setTimeout>) };

/**
 * Creates the preview loader. A preview object on the row is shown at once. A function on the row, or the page's `fallback`, is called after the delay, if the row is still highlighted. Each request has its own `AbortController`,
 * and highlighting another row aborts it; a late answer is ignored. Answers are cached by key (the least recently used removed first), so highlighting a row again shows it at once. While a request is pending only `onWait`
 * and, later, `onStale` are called. A failed request shows no preview and is not cached. The row is requested again only if it is highlighted after another row.
 *
 * @example
 * const loader = createPreviewLoader({ fallback: () => async (row) => ({ facts: [{ label: "Id", value: row.id }] }), debounceMs: 150, staleMs: 300, cacheSize: 100, onShow: (target, preview) => draw(target.row, preview) });
 * loader.highlight("planets\u0000mars", { id: "mars", label: "Mars" }, "planets");
 */
export function createPreviewLoader(options: PreviewLoaderOptions): PreviewLoader {
  const timers = options.timers ?? realTimers;
  const cache = new Map<string, SearchPreview | undefined>();
  let waiting: unknown;
  let hasWaiting = false;
  let staleTimer: unknown;
  let hasStale = false;
  let serial = 0;
  let controller: AbortController | undefined;
  let current: string | undefined;
  let calls = 0;

  const clearTimers = (): void => {
    if (hasWaiting) timers.clear(waiting);
    if (hasStale) timers.clear(staleTimer);
    hasWaiting = false;
    hasStale = false;
  };

  const keep = (key: string, preview: SearchPreview | undefined): void => {
    cache.delete(key);
    cache.set(key, preview);
    while (cache.size > Math.max(1, options.cacheSize)) {
      const oldest = cache.keys().next().value;
      if (oldest === undefined) break;
      cache.delete(oldest);
    }
  };

  const ask = async (target: PreviewTarget, load: SearchPreviewSource, mine: number): Promise<void> => {
    controller?.abort();
    const own = new AbortController();
    controller = own;
    calls += 1;
    let preview: SearchPreview | undefined;
    let failed = false;
    // only the page's function is inside the try: an error in handling its answer is not a failed load
    try {
      preview = sanitizePreview(await load(target.row, { signal: own.signal, group: target.group }));
    } catch {
      failed = true;
    }
    if (mine !== serial || own.signal.aborted) return;
    // the call has ended, so the next highlight need not abort it
    if (controller === own) controller = undefined;
    clearTimers();
    // cache the validated answer. A failure is shown but not cached, and the row is requested again only after another row has been highlighted
    if (!failed) keep(target.key, preview);
    options.onShow(target, preview, failed);
  };

  const cancel = (): void => {
    clearTimers();
    serial += 1;
    controller?.abort();
    controller = undefined;
    current = undefined;
  };

  return {
    highlight(key, row, group) {
      if (key === current) return;
      clearTimers();
      controller?.abort();
      serial += 1;
      const mine = serial;
      current = key;
      const target: PreviewTarget = { key, row, group };
      const own = row.preview;
      // a preview on the row is shown every time and not cached, because the page's next answer may have a newer one
      if (own !== undefined && typeof own !== "function") {
        options.onShow(target, sanitizePreview(own), false);
        return;
      }
      if (cache.has(key)) {
        const kept = cache.get(key);
        keep(key, kept);
        options.onShow(target, kept, false);
        return;
      }
      const load = typeof own === "function" ? own : options.fallback();
      if (load === undefined) {
        options.onShow(target, undefined, false);
        return;
      }
      options.onWait?.(target);
      hasStale = true;
      staleTimer = timers.set(() => {
        hasStale = false;
        if (mine === serial) options.onStale?.(target);
      }, options.staleMs);
      hasWaiting = true;
      waiting = timers.set(() => {
        hasWaiting = false;
        // report an error thrown by `onShow` as an uncaught error, not as a failed load
        ask(target, load, mine).catch((error: unknown) => (globalThis as { reportError?: (error: unknown) => void }).reportError?.(error));
      }, Math.max(0, options.debounceMs));
    },
    cancel,
    clear() {
      cancel();
      cache.clear();
    },
    get calls() {
      return calls;
    },
    get size() {
      return cache.size;
    },
  };
}
