// A credit line in pieces, some of them links (a licence, a source's page), for the embed panel and the page
// frame: the rule for which addresses may be links, and conversion of the pieces to nodes or HTML.

/**
 * One piece of a credit line: a string or a link. A link's `href` is used only if it is http, https or
 * relative; otherwise (javascript:, data:) only its text is shown. Links open in a new tab.
 *
 * @example
 * ```ts
 * import type { CreditPart } from "@johnmorrisdotca/kazoku-ui/embed-panel/element";
 *
 * const credit: CreditPart[] = ["Flag: ", { text: "CC BY 2.5", href: "https://creativecommons.org/licenses/by/2.5/" }];
 * ```
 */
export type CreditPart = string | { text: string; href: string };

/** Returns the address if it is http, https or relative, else null (as for javascript:, data: and vbscript:, in any case and with leading spaces). */
export function safeHref(href: unknown, base = "https://example.invalid/"): string | null {
  if (typeof href !== "string" || href.trim() === "") return null;
  try {
    const url = new URL(href, base);
    return url.protocol === "https:" || url.protocol === "http:" ? href : null;
  } catch {
    return null;
  }
}

/** The non-empty pieces (strings, or links with non-empty text). Returns an empty list if the input is not a list. */
export function creditPieces(parts: unknown): CreditPart[] {
  return (Array.isArray(parts) ? (parts as CreditPart[]) : []).filter((part) => (typeof part === "string" ? part !== "" : typeof part?.text === "string" && part.text !== ""));
}

/** The pieces' text only, for a screen reader label or a line without links. */
export function creditText(parts: unknown): string {
  return creditPieces(parts)
    .map((part) => (typeof part === "string" ? part : part.text))
    .join("");
}

/**
 * The pieces as nodes: text, and `<a>` links (with the given `part`) where the address is allowed. A link opens in a new tab
 * (`target="_blank"`, `rel="noopener noreferrer"`); otherwise, inside someone else's frame, it would replace the frame's content.
 */
export function creditNodes(doc: Document, parts: readonly CreditPart[], options: { part: string }): (string | HTMLAnchorElement)[] {
  return creditPieces(parts).map((part) => {
    if (typeof part === "string") return part;
    const href = safeHref(part.href, doc.baseURI);
    if (href === null) return part.text;
    const link = doc.createElement("a");
    link.href = href;
    link.textContent = part.text;
    link.setAttribute("part", options.part);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    return link;
  });
}

/** Parses pieces from a JSON attribute. Returns null if there are none or the text is not a list of pieces. */
export function parseCreditParts(json: string | null): CreditPart[] | null {
  if (json === null || json.trim() === "") return null;
  try {
    const value: unknown = JSON.parse(json);
    if (!Array.isArray(value)) return null;
    const parts = value.filter(
      (one): one is CreditPart =>
        typeof one === "string" || (typeof one === "object" && one !== null && typeof (one as { text?: unknown }).text === "string" && typeof (one as { href?: unknown }).href === "string"),
    );
    return parts.length > 0 ? parts : null;
  } catch {
    return null;
  }
}
