// <kazoku-full-screen>: a floating button that gives one part of the page the whole window, and the browser's full screen where there is one. The button or Escape goes back.
// It writes `data-full` on <html> and `data-full-part` on the part, makes the rest of the page inert, and fires a `kazoku-fullchange` event and a window `resize`, so a view redraws at its new size.
import { EVENT as LANGUAGE_EVENT } from "../language-picker/index.ts";
import { adoptStyles } from "../shared/adopt.ts";
import { followLanguage } from "../shared/language.ts";
import { watchScheme } from "../shared/scheme.ts";
import { resolveTarget } from "../shared/target.ts";
import { FULL_ATTRIBUTE, FULL_MIN_WIDTH_PX, FULL_PART_ATTRIBUTE, fullCss } from "./full.ts";
import { EVENT, TAG } from "./index.ts";
import { STYLES } from "./styles.ts";
import { type FullWords, languageOf, wordsFor } from "./words.ts";

export { EVENT, TAG };

/** The `detail` of the `kazoku-fullchange` event. */
export interface FullChangeDetail {
  /** Whether the part fills the window now. */
  full: boolean;
  /** `user` (the button), `key` (Escape), `browser` (the browser left its full screen), `narrow` (the window became a phone's width) or `set` (the page's own code). */
  reason: "user" | "key" | "browser" | "narrow" | "set";
  /** The part that fills the window. */
  target: Element;
}

const ICON = {
  open: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>',
};

/**
 * Attributes: `target` (a CSS selector for the part that fills the window; the page's `<main>` by default), `browser` (`off` fills the window without asking for the browser's full screen), `lang` (`en`,
 * `ja` or `fr`), `theme` (`light` or `dark`: its own appearance; otherwise the page's). Put the element straight in the `<body>` or inside the part. On a phone it is hidden.
 */
export class FullScreenElement extends HTMLElement {
  static observedAttributes = ["lang"];

  #root: ShadowRoot;
  #part: Element | undefined;
  #inerted: Element[] = [];
  #words: Partial<FullWords> = {};
  #styled = false;
  #stop: (() => void)[] = [];

  constructor() {
    super();
    this.#root = this.attachShadow({ mode: "open" });
  }

  /** Whether the part fills the window. Setting it opens or closes it (event reason `set`). */
  get full(): boolean {
    return this.#part !== undefined;
  }

  set full(next: boolean) {
    this.#choose(Boolean(next), "set");
  }

  /** Overrides the built-in labels, for example `{ open: "Fill the window" }`. */
  set words(words: Partial<FullWords>) {
    this.#words = words;
    this.#render();
  }

  /** Opens or closes the full window, like the button. */
  toggle(): void {
    this.#choose(!this.full, "user");
  }

  connectedCallback(): void {
    const page = this.ownerDocument;
    if (!this.#styled) {
      adoptStyles(this.#root, STYLES, this.nonce);
      this.#styled = true;
    }
    adoptStyles(page, fullCss(), this.nonce);
    this.#stop.push(watchScheme(this), followLanguage(this, () => this.#render()));
    const listen = (target: EventTarget, name: string, handler: (event: Event) => void): void => {
      target.addEventListener(name, handler);
      this.#stop.push(() => target.removeEventListener(name, handler));
    };
    listen(page, LANGUAGE_EVENT, () => this.#render());
    listen(page, "keydown", (event) => {
      if ((event as KeyboardEvent).key === "Escape" && !event.defaultPrevented && this.full) this.#choose(false, "key");
    });
    listen(page, "fullscreenchange", () => {
      if (page.fullscreenElement === null && this.full) this.#choose(false, "browser");
    });
    const phone = matchMedia(`(max-width: ${FULL_MIN_WIDTH_PX - 1}px)`);
    listen(phone, "change", () => {
      if (phone.matches && this.full) this.#choose(false, "narrow");
    });
    this.#render();
  }

  disconnectedCallback(): void {
    this.#choose(false, "set");
    for (const stop of this.#stop.splice(0)) stop();
  }

  attributeChangedCallback(): void {
    if (this.isConnected) this.#render();
  }

  #choose(full: boolean, reason: FullChangeDetail["reason"]): void {
    if (full === this.full) return;
    const page = this.ownerDocument;
    const root = page.documentElement;
    const part = this.#part ?? resolveTarget(this, this.getAttribute("target") || "main");
    if (part === undefined) return;
    if (full) {
      this.#part = part;
      part.setAttribute(FULL_PART_ATTRIBUTE, "");
      this.#hideRest(part);
      if (reason === "user" && this.getAttribute("browser") !== "off" && root.requestFullscreen !== undefined) {
        // A browser may refuse. The part fills the window without it.
        root.requestFullscreen().then(() => {
          if (!this.full) this.#leaveBrowser();
        }, () => undefined);
      }
    } else {
      this.#part = undefined;
      part.removeAttribute(FULL_PART_ATTRIBUTE);
      for (const node of this.#inerted.splice(0)) node.removeAttribute("inert");
      this.#leaveBrowser();
    }
    root.toggleAttribute(FULL_ATTRIBUTE, full);
    this.#render();
    const detail: FullChangeDetail = { full, reason, target: part };
    this.dispatchEvent(new CustomEvent<FullChangeDetail>(EVENT, { detail, bubbles: true, composed: true }));
    // Views that size themselves listen for window resize; by the next frame the new layout is in place.
    const view = page.defaultView;
    view?.requestAnimationFrame(() => view.dispatchEvent(new Event("resize")));
  }

  /** Keeps the keyboard and a screen reader out of the page behind the part, but not out of this button. */
  #hideRest(part: Element): void {
    for (let node: Element = part; node.parentElement !== null && node !== this.ownerDocument.body; node = node.parentElement) {
      for (const sibling of node.parentElement.children) {
        if (sibling === node || sibling.contains(this) || sibling.hasAttribute("inert") || ["SCRIPT", "STYLE"].includes(sibling.tagName)) continue;
        sibling.setAttribute("inert", "");
        this.#inerted.push(sibling);
      }
    }
  }

  #leaveBrowser(): void {
    const page = this.ownerDocument;
    if (page.fullscreenElement === page.documentElement) page.exitFullscreen().catch(() => undefined);
  }

  #render(): void {
    const language = languageOf(this.getAttribute("lang") ?? this.closest("[lang]")?.getAttribute("lang") ?? this.ownerDocument.documentElement.lang);
    const words = wordsFor(language, this.#words);
    let button = this.#root.querySelector<HTMLButtonElement>("button");
    if (button === null) {
      button = this.ownerDocument.createElement("button");
      button.type = "button";
      button.setAttribute("part", "button");
      button.addEventListener("click", () => this.toggle());
      this.#root.append(button);
    }
    // The button's name is the action a press performs, so there is no aria-pressed that could contradict it.
    button.innerHTML = `${this.full ? ICON.close : ICON.open}<span class="t"></span>`;
    (button.querySelector(".t") as HTMLElement).textContent = this.full ? words.close : words.open;
    button.setAttribute("lang", language);
    this.toggleAttribute("data-on", this.full);
  }
}
