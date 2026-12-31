// Puts an element's styles into its shadow root (or a page) in a way a strict Content-Security-Policy allows.
//
// A `<style>` written into a shadow root is inline style, which `style-src 'self'` blocks. A constructable stylesheet added to `adoptedStyleSheets` is not inline
// markup and the policy does not need to allow it, so it is used where supported. In older browsers the same CSS goes into a `<style>` element, which a
// page with a strict `style-src` can allow with a nonce: the element's `nonce` is copied to the `<style>`.
const sheets = new Map<string, CSSStyleSheet>();

/** True when this browser can adopt a constructable stylesheet into a shadow root. */
export function canAdopt(root: ShadowRoot | Document): boolean {
  return typeof CSSStyleSheet === "function" && "replaceSync" in CSSStyleSheet.prototype && "adoptedStyleSheets" in root;
}

/** Adds `css` to `root`: as an adopted stylesheet where there is one (one sheet, shared by every element with the same text), else as a `<style>` with `nonce`. */
export function adoptStyles(root: ShadowRoot | Document, css: string, nonce = ""): void {
  if (canAdopt(root)) {
    try {
      let sheet = sheets.get(css);
      if (sheet === undefined) {
        sheet = new CSSStyleSheet();
        sheet.replaceSync(css);
        sheets.set(css, sheet);
      }
      if (!root.adoptedStyleSheets.includes(sheet)) root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
      return;
    } catch {
      /* the browser has the API but rejects it: use the <style> below */
    }
  }
  const style = (root.ownerDocument ?? document).createElement("style");
  if (nonce !== "") style.setAttribute("nonce", nonce);
  style.textContent = css;
  ("head" in root ? root.head : root).prepend(style);
}
