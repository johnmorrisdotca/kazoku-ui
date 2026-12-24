// The header and the credit line as HTML a build writes into the page, so the built file has the text (and a link home) before any script runs. The element
// takes over when its script loads and shows the same content in the current language. Until then, or without script, the content inside the tag is shown.
import { type CreditPart, creditPieces, creditText, safeHref } from "../shared/credit-parts.ts";
import { escapeHtml, pickText, type PageTexts } from "./text.ts";
import { wordsFor, type Language, type PageFrameWords } from "./words.ts";

/**
 * The page's credit line in each language: a string, or pieces (strings or `{ text, href }`) so that a
 * licence and its source can each be a link (only http, https and relative addresses become links). English is required.
 */
export interface PageCredits {
  en: string | readonly CreditPart[];
  ja?: string | readonly CreditPart[];
  fr?: string | readonly CreditPart[];
}

/** A line, or its pieces, as plain text (for the `credits` attributes and screen readers). */
const plain = (line: string | readonly CreditPart[] | undefined): string | undefined => (line === undefined ? undefined : typeof line === "string" ? line : creditText(line));
/** A line, or its pieces, as HTML: with text escaped. Allowed addresses become links that open in a new tab. */
const lineHtml = (line: string | readonly CreditPart[]): string =>
  typeof line === "string"
    ? escapeHtml(line)
    : creditPieces(line)
        .map((part) => {
          if (typeof part === "string") return escapeHtml(part);
          const href = safeHref(part.href);
          return href === null ? escapeHtml(part.text) : `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(part.text)}</a>`;
        })
        .join("");

/** Options for the header: its links and how it is written. */
export interface PageHeaderOptions {
  /** The demo's home page, as a URL relative to the page or absolute. Default `index.html`. */
  home?: string;
  /** The printable sheets, when the package has them. If omitted, the header has no Sheets link. */
  sheets?: string;
  /** The language of the text inside the tag. Default `en`; the element updates it to the current language. */
  language?: Language;
  /** Also set the document's title and description from this text when the language changes (the element's `meta` attribute). */
  meta?: boolean;
  /** Overrides for the built-in Home and sheets link text. */
  words?: Partial<PageFrameWords>;
}

const attribute = (name: string, value: string | undefined): string => (value === undefined || value === "" ? "" : ` ${name}="${escapeHtml(value)}"`);

/**
 * `<kazoku-page-header>` as a string, for a build: the package's name, what this page shows, the page's description (used by `meta`) and the links, with the same text
 * inside the tag as the no-script fallback. Needs no DOM.
 *
 * @example
 * pageHeaderHtml(
 *   { en: { name: "Hoshi Stars", what: "The 88 constellations", description: "…" }, ja: { name: "星 Hoshi Stars", what: "88の星座", description: "…" } },
 *   { sheets: "kids.html" },
 * );
 */
export function pageHeaderHtml(texts: PageTexts, options: PageHeaderOptions = {}): string {
  const language = options.language ?? "en";
  const home = options.home ?? "index.html";
  const words = wordsFor(language, options.words);
  const text = pickText(texts, language);
  const attrs =
    attribute("name", texts.en.name) + attribute("what", texts.en.what) + attribute("description", texts.en.description) +
    (texts.ja === undefined ? "" : attribute("name-ja", texts.ja.name) + attribute("what-ja", texts.ja.what) + attribute("description-ja", texts.ja.description)) +
    attribute("home", home) + attribute("sheets", options.sheets) + (options.meta === true ? " meta" : "");
  const links = `<a href="${escapeHtml(home)}">${escapeHtml(words.home)}</a>${options.sheets === undefined ? "" : ` <a href="${escapeHtml(options.sheets)}">${escapeHtml(words.sheets)}</a>`}`;
  return `<kazoku-page-header${attrs}><p><strong>${escapeHtml(text.name)}</strong>${escapeHtml(words.colon)}${escapeHtml(text.what)}</p><p>${links}</p></kazoku-page-header>`;
}

/** Options for the credit line. */
export interface PageCreditsOptions {
  /** A link to the NOTICE or credits page ("Data and credits"). With a line of credits too, the link follows it. */
  href?: string;
  /** The small form for a page embedded in someone else's site: the credit line only. */
  embed?: boolean;
  /** The language of the text inside the tag. Default `en`. */
  language?: Language;
  /** Overrides for the built-in words. */
  words?: Partial<PageFrameWords>;
}

/**
 * `<kazoku-page-credits>` as a string, for a build. Pass the page's credit line, an `href` to a credits page, or both. A line passed
 * in pieces keeps its links, both in the `credit-parts` attributes and in the content inside the tag.
 *
 * @example
 * pageCreditsHtml({ en: "Stars: Yale Bright Star Catalogue (public domain).", ja: "星：イェール輝星星表（パブリックドメイン）。" }, { href: "NOTICE.html" });
 * pageCreditsHtml({ en: ["Flag: ", { text: "CC BY 2.5", href: "https://creativecommons.org/licenses/by/2.5/" }] }, { embed: true });
 */
export function pageCreditsHtml(credits: PageCredits | undefined, options: PageCreditsOptions = {}): string {
  const language = options.language ?? "en";
  const words = wordsFor(language, options.words);
  const line = credits === undefined ? "" : (credits[language] ?? credits.en);
  const pieces = (value: string | readonly CreditPart[] | undefined): string | undefined => (value === undefined || typeof value === "string" ? undefined : JSON.stringify(creditPieces(value)));
  const attrs =
    (credits === undefined
      ? ""
      : attribute("credits", plain(credits.en)) + attribute("credits-ja", plain(credits.ja)) + attribute("credit-parts", pieces(credits.en)) + attribute("credit-parts-ja", pieces(credits.ja))) +
    attribute("href", options.href) +
    (options.embed === true ? " embed" : "");
  const link = options.href === undefined ? "" : ` <a href="${escapeHtml(options.href)}">${escapeHtml(words.credits)}</a>`;
  return `<kazoku-page-credits${attrs}><p>${lineHtml(line)}${link}</p></kazoku-page-credits>`;
}

/** Options for the footer. */
export interface PageFooterOptions {
  /** `view` (the default): one quiet line; `page`: the reading page's footer. */
  variant?: "view" | "page";
  /** The page of data and credits. */
  href?: string;
  /** The package's name, for "Drawn with …", and where it links. */
  package?: string;
  packageHref?: string;
  /** The how-to-cite page and the printable sheets. An omitted one gets no link. */
  citeHref?: string;
  sheetsHref?: string;
  /** A link home; `index.html` by default. */
  home?: string;
  /** The language of the text inside the tag. Default `en`. */
  language?: Language;
  /** Overrides for the built-in words. */
  words?: Partial<PageFrameWords>;
}

/**
 * `<kazoku-page-footer>` as a string, for a build: with the same links and text inside the tag as the no-script fallback.
 *
 * @example
 * pageFooterHtml({ variant: "page", package: "Hoshi Stars", href: "credits.html", citeHref: "cite.html", sheetsHref: "sheets.html" });
 */
export function pageFooterHtml(options: PageFooterOptions = {}): string {
  const language = options.language ?? "en";
  const words = wordsFor(language, options.words);
  const home = options.home ?? "index.html";
  const link = (to: string | undefined, text: string): string => (to === undefined || to === "" ? "" : `<a href="${escapeHtml(to)}">${escapeHtml(text)}</a>`);
  const attrs = attribute("variant", options.variant === "page" ? "page" : undefined) + attribute("href", options.href) + attribute("package", options.package) + attribute("package-href", options.packageHref) + attribute("cite-href", options.citeHref) + attribute("sheets-href", options.sheetsHref) + attribute("home", home);
  if (options.variant !== "page") return `<kazoku-page-footer${attrs}><p>${escapeHtml(words.positions)}${options.href === undefined ? "" : ` · ${link(options.href, words.credits)}`}</p></kazoku-page-footer>`;
  const items = [
    options.package === undefined ? "" : `<li>${escapeHtml(words.drawnWith)} ${link(options.packageHref, options.package) || escapeHtml(options.package)}</li>`,
    options.href === undefined ? "" : `<li>${escapeHtml(words.sourcesLead)} ${link(options.href, words.credits)}</li>`,
    options.citeHref === undefined ? "" : `<li>${link(options.citeHref, words.cite)}</li>`,
    options.sheetsHref === undefined ? "" : `<li>${link(options.sheetsHref, words.sheetsToPrint)}</li>`,
    `<li>${link(home, words.home)}</li>`,
  ];
  return `<kazoku-page-footer${attrs}><footer><ul>${items.join("")}</ul></footer></kazoku-page-footer>`;
}
