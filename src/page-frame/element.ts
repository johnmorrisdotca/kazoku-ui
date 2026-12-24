// <kazoku-page-header> and <kazoku-page-credits>: which every demo page shows outside any menu. The header is one line (the package's name, what this page shows) with a Home
// link and, when the package has them, a Sheets link. It goes inside the page's own top bar. The credit line is the page's data credits, or a link
// to them, above the family footer. The embed form of the credit line is only the credit, in small type. Both follow the page's `lang` (the language picker sets it on <html>) and update their
// text when it changes. They change nothing else on the page except to set `touch-action: manipulation` on the document, so a quick second tap on a button does not zoom the page on an iPhone.
import { type CreditPart, creditNodes, creditText, parseCreditParts, safeHref } from "../shared/credit-parts.ts";
import { adoptStyles } from "../shared/adopt.ts";
import { watchScheme } from "../shared/scheme.ts";
import { samePage } from "./link.ts";
import { applyPageMeta } from "./meta.ts";
import { holdPresses } from "./presses.ts";
import { CREDITS_TAG, TAG } from "./index.ts";
import { CREDITS_STYLES, HEADER_STYLES } from "./styles.ts";
import { type PageText, type PageTexts } from "./text.ts";
import { languageOf, type Language, type PageFrameWords, wordsFor } from "./words.ts";

export { CREDITS_TAG, TAG };
export { FOOTER_TAG, PageFooterElement } from "./footer.ts";

/** The language for an element: its own `lang`, else the nearest ancestor's, else the page's. */
function languageFor(element: HTMLElement): Language {
  return languageOf(element.getAttribute("lang") ?? element.closest("[lang]")?.getAttribute("lang") ?? element.ownerDocument.documentElement.lang);
}

/** The attribute for a language: `what-ja` for Japanese if present, else `what`. */
function attributeIn(element: HTMLElement, name: string, language: Language): string {
  return (language === "ja" ? element.getAttribute(`${name}-ja`) : null) ?? element.getAttribute(name) ?? "";
}

/** Calls `render` whenever <html lang> or the element's own `lang` changes, so its text stays in the page's language. */
function followLanguage(element: HTMLElement, render: () => void): () => void {
  const observer = new MutationObserver(render);
  observer.observe(element.ownerDocument.documentElement, { attributes: true, attributeFilter: ["lang"] });
  return () => observer.disconnect();
}

/**
 * Attributes: `name` (the package's name), `what` (what this page shows, in plain words), `home` (the demo's home page; `index.html` by default), `sheets` (the printable sheets; there is no
 * Sheets link without it), `description` (the page's description) and `meta` (also set the document's `<title>` and description from this text, in the current language, each time
 * it changes), and `lang`. `name`, `what` and `description` each have a Japanese version with `-ja` (`what-ja`); a language without one gets the English. The `texts` property takes the same
 * text as one table (`{ en: { name, what, description }, ja: { … } }`), the same table `pageHeadHtml` uses. On the home page, Home is marked as the current page.
 * The content inside the tag is shown until the script loads, or if scripting is off. Parts: `bar`, `line`, `link`.
 */
export class PageHeaderElement extends HTMLElement {
  static observedAttributes = ["name", "name-ja", "what", "what-ja", "description", "description-ja", "home", "sheets", "meta", "lang"];

  #root: ShadowRoot;
  #texts: PageTexts | undefined;
  #words: Partial<PageFrameWords> = {};
  #stop: (() => void)[] = [];
  #styled = false;
  #ready = false;

  constructor() {
    super();
    this.#root = this.attachShadow({ mode: "open" });
  }

  /** The page's text as one table. It overrides the attributes. */
  get texts(): PageTexts | undefined {
    return this.#texts;
  }

  set texts(texts: PageTexts | undefined) {
    this.#texts = texts;
    if (this.#ready) this.#render();
  }

  /** Overrides for the built-in Home and sheets link text, for example `{ sheets: "Sheets to print" }`. */
  set words(words: Partial<PageFrameWords>) {
    this.#words = words;
    if (this.#ready) this.#render();
  }

  connectedCallback(): void {
    if (!this.#styled) {
      adoptStyles(this.#root, HEADER_STYLES, this.nonce);
      this.#styled = true;
    }
    this.#stop.push(watchScheme(this), followLanguage(this, () => this.#render()), holdPresses(this.ownerDocument));
    this.#ready = true;
    this.#render();
  }

  disconnectedCallback(): void {
    for (const stop of this.#stop.splice(0)) stop();
    this.#ready = false;
  }

  attributeChangedCallback(): void {
    if (this.#ready) this.#render();
  }

  #textFor(language: Language): PageText {
    if (this.#texts !== undefined) return this.#texts[language] ?? this.#texts.en;
    return { name: attributeIn(this, "name", language), what: attributeIn(this, "what", language), description: attributeIn(this, "description", language) };
  }

  #render(): void {
    const language = languageFor(this);
    const words = wordsFor(language, this.#words);
    const text = this.#textFor(language);
    let bar = this.#root.querySelector<HTMLElement>(".bar");
    if (bar === null) {
      bar = this.ownerDocument.createElement("div");
      bar.className = "bar";
      bar.setAttribute("part", "bar");
      this.#root.append(bar);
    }
    bar.setAttribute("lang", language);
    const line = this.ownerDocument.createElement("p");
    line.className = "line";
    line.setAttribute("part", "line");
    const name = this.ownerDocument.createElement("strong");
    name.className = "name";
    name.textContent = text.name;
    line.append(name, words.colon, text.what);
    const nav = this.ownerDocument.createElement("nav");
    nav.setAttribute("aria-label", words.site);
    const here = this.ownerDocument.location?.href ?? "";
    const link = (href: string, label: string): void => {
      const safe = safeHref(href, this.ownerDocument.baseURI);
      if (safe === null) return;
      const a = this.ownerDocument.createElement("a");
      a.href = safe;
      a.textContent = label;
      a.setAttribute("part", "link");
      if (samePage(href, here)) a.setAttribute("aria-current", "page");
      nav.append(a);
    };
    link(this.getAttribute("home") || "index.html", words.home);
    const sheets = this.getAttribute("sheets");
    if (sheets) link(sheets, words.sheets);
    bar.replaceChildren(line, nav);
    if (this.hasAttribute("meta")) {
      const texts: PageTexts = this.#texts ?? { en: this.#textFor("en"), ja: this.#textFor("ja") };
      applyPageMeta(this.ownerDocument, texts, language);
    }
  }
}

/**
 * Attributes: `credits` (this page's credit line, for example "Stars: Yale Bright Star Catalogue, public domain"), `credits-ja`, `credit-parts` and `credit-parts-ja` (the line in
 * pieces, as JSON: `["Flag: ", { "text": "CC BY 2.5", "href": "https://creativecommons.org/licenses/by/2.5/" }]`, so a licence and its source can each be a link; only http,
 * https and relative addresses become links), `href` (a link to the NOTICE or credits page,
 * labelled "Data and credits"; with a line of credits, the link follows it), `embed` (the small form for a page embedded in someone else's: the credit line only) and `lang`. A line of credits
 * alone is preceded by "Data and credits:". It is always visible, never collapsed. The content inside the tag is shown until the script loads, or if scripting is off. Parts: `box`, `text`, `link`,
 * `credit-link` (a piece's link, which opens in a new tab).
 */
export class PageCreditsElement extends HTMLElement {
  static observedAttributes = ["credits", "credits-ja", "credit-parts", "credit-parts-ja", "href", "embed", "lang"];

  #root: ShadowRoot;
  #words: Partial<PageFrameWords> = {};
  #pieces: Partial<Record<Language, readonly CreditPart[]>> | null = null;
  #stop: (() => void)[] = [];
  #styled = false;
  #ready = false;

  constructor() {
    super();
    this.#root = this.attachShadow({ mode: "open" });
  }

  /** Overrides for the built-in words, for example `{ credits: "Sources" }`. */
  set words(words: Partial<PageFrameWords>) {
    this.#words = words;
    if (this.#ready) this.#render();
  }

  /**
   * The credit line in pieces. It overrides the `credits` attributes. Give one list for all languages, or one per
   * (`{ en: [...], ja: [...] }`). A piece is a text or `{ text, href }`; only http, https and relative addresses become links.
   *
   * @example
   * ```ts
   * document.querySelector("kazoku-page-credits")!.credits = {
   *   en: ["Flag: ", { text: "CC BY 2.5", href: "https://creativecommons.org/licenses/by/2.5/" }],
   *   ja: ["旗：", { text: "CC BY 2.5", href: "https://creativecommons.org/licenses/by/2.5/" }],
   * };
   * ```
   */
  set credits(pieces: readonly CreditPart[] | Partial<Record<Language, readonly CreditPart[]>> | null) {
    this.#pieces = pieces === null ? null : Array.isArray(pieces) ? { en: pieces as readonly CreditPart[] } : (pieces as Partial<Record<Language, readonly CreditPart[]>>);
    if (this.#ready) this.#render();
  }

  connectedCallback(): void {
    if (!this.#styled) {
      adoptStyles(this.#root, CREDITS_STYLES, this.nonce);
      this.#styled = true;
    }
    this.#stop.push(watchScheme(this), followLanguage(this, () => this.#render()), holdPresses(this.ownerDocument));
    this.#ready = true;
    this.#render();
  }

  disconnectedCallback(): void {
    for (const stop of this.#stop.splice(0)) stop();
    this.#ready = false;
  }

  attributeChangedCallback(): void {
    if (this.#ready) this.#render();
  }

  #render(): void {
    const language = languageFor(this);
    const words = wordsFor(language, this.#words);
    const pieces = this.#pieces?.[language] ?? this.#pieces?.en ?? parseCreditParts(attributeIn(this, "credit-parts", language) || null);
    const linked = pieces !== null && creditText(pieces).trim() !== "";
    const credits = linked ? creditText(pieces).trim() : attributeIn(this, "credits", language).trim();
    const href = safeHref(this.getAttribute("href"), this.ownerDocument.baseURI);
    let box = this.#root.querySelector<HTMLElement>(".box");
    if (box === null) {
      box = this.ownerDocument.createElement("section");
      box.className = "box";
      box.setAttribute("part", "box");
      this.#root.append(box);
    }
    box.setAttribute("lang", language);
    box.setAttribute("aria-label", words.credits);
    const parts: HTMLElement[] = [];
    if (credits !== "") {
      const text = this.ownerDocument.createElement("p");
      text.setAttribute("part", "text");
      if (!href) {
        const lead = this.ownerDocument.createElement("strong");
        lead.className = "lead";
        lead.textContent = `${words.credits}${words.colon}`;
        text.append(lead);
      }
      if (linked) text.append(...creditNodes(this.ownerDocument, pieces, { part: "credit-link" }));
      else text.append(credits);
      parts.push(text);
    }
    if (href) {
      const a = this.ownerDocument.createElement("a");
      a.href = href;
      a.textContent = words.credits;
      a.setAttribute("part", "link");
      // inside someone else's frame, the credits page opens in a new tab: its site may not allow framing, which would leave the view blank
      if (this.hasAttribute("embed")) {
        a.target = "_blank";
        a.rel = "noopener";
      }
      parts.push(a);
    }
    box.replaceChildren(...parts);
    this.toggleAttribute("data-empty", parts.length === 0);
  }
}
