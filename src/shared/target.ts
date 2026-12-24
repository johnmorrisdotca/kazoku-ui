/** Finds a part's target element from a CSS selector, searching the part's own tree first (so it works inside a shadow root), then the document. With no selector it returns the page's <html>. Returns `undefined` if the selector is invalid or matches nothing. */
export function resolveTarget(host: HTMLElement, selector: string | null): Element | undefined {
  if (selector === null || selector === "") return host.ownerDocument.documentElement;
  try {
    return (host.getRootNode() as Document | ShadowRoot).querySelector(selector) ?? host.ownerDocument.querySelector(selector) ?? undefined;
  } catch {
    return undefined;
  }
}
