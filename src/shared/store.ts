// localStorage access for choices a page saves on the device. Every call is in a try/catch, so where storage is unavailable (a private window, blocked site data, a sandboxed frame) it behaves like an empty store.
export function localStore(): Storage | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

export function remember(key: string, value: string): void {
  try {
    localStore()?.setItem(key, value);
  } catch {
    /* not saved; the choice still applies to this page */
  }
}
