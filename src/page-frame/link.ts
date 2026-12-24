// Checks whether a link points to the current page. The header uses it to mark Home as the current page on the home page.

/** `index.html` and a trailing slash are the same page; the query string and hash are ignored. */
const pageOf = (url: URL): string => url.pathname.replace(/index\.html$/, "");

/**
 * True when `href` (relative to `base`) is the page at `base`: `index.html`, `./` and `/demo/` are one page, and the query string and hash are ignored.
 *
 * @example
 * samePage("index.html", "https://example.org/demo/?lang=ja"); // true
 * samePage("kids.html", "https://example.org/demo/"); // false
 */
export function samePage(href: string, base: string): boolean {
  try {
    const here = new URL(base);
    const there = new URL(href, here);
    return there.origin === here.origin && pageOf(there) === pageOf(here);
  } catch {
    return false;
  }
}
