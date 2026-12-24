// <kazoku-language-picker>: a globe button with the current code that opens the language list, or, with `inline`, a row of language buttons. It writes the choice as `lang` on a target (the page's <html> by default),
// keeps it in the address and optionally in localStorage, and fires a `kazoku-languagechange` event. It does not translate anything: the page updates its own text from the event.
import { createAddressState } from "../address-state/address.ts";
import { WORDS as MENU_WORDS } from "../menu/words.ts";
import { adoptStyles } from "../shared/adopt.ts";
import { watchScheme } from "../shared/scheme.ts";
import { localStore, remember } from "../shared/store.ts";
import { resolveTarget } from "../shared/target.ts";
import { EVENT, TAG } from "./index.ts";
import { applyLanguage, LANGUAGE_ADDRESS_KEY, LANGUAGE_STORAGE_KEY, languageName, matchLanguage, parseLanguages, startingLanguage } from "./languages.ts";
import { STYLES } from "./styles.ts";
import { languageOf, type PickerWords, WORDS, wordsFor } from "./words.ts";

export { EVENT, TAG };

const GLOBE = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>`;

function englishName(code: string): string {
  try {
    return new Intl.DisplayNames("en", { type: "language", fallback: "none" }).of(code) ?? code.toUpperCase();
  } catch {
    return code.toUpperCase();
  }
}

/** The `detail` of the `kazoku-languagechange` event. */
export interface LanguageChangeDetail {
  /** The chosen language: one of the page's codes, in lower case ("en", "ja"). */
  lang: string;
  /** The previous language; `undefined` at `init`. */
  previous: string | undefined;
  /** `init` (once, shortly after it connects), `user` (a button), `set` (the `value` property or attribute) or `external` (other code changed the target's `lang`). */
  reason: "init" | "user" | "set" | "external";
  /** The element that gets `lang`. */
  target: Element;
}

/**
 * Attributes: `languages` (the codes, `en ja` by default), `value` (the starting language), `target` (a CSS selector for the element that gets `lang`; the page's <html>
 * by default), `address` (keep the choice in `?lang=`, or the key `address-key` names), `storage` (also remember it in localStorage under that key; a bare `storage` uses
 * `kazoku-lang`), `theme` (`light` or `dark`: its own appearance), `inline` (a row of language buttons in place of the globe button and its list; `compact`, the default, is still accepted). The starting language is taken from the first of: the address, the store, `value`, the user's languages
 * (`navigator.languages`), the target's own `lang`, then the first code.
 */
export class LanguagePickerElement extends HTMLElement {
  static observedAttributes = ["languages", "value", "target", "inline"];

  #root: ShadowRoot;
  #list: string[] = [];
  #lang = "";
  #target: Element | undefined;
  #names: Record<string, string> = {};
  #words: Partial<PickerWords> = {};
  #ready = false;
  #styled = false;
  #address = createAddressState({ delay: 0 });
  #stop: (() => void)[] = [];
  #watching: MutationObserver | undefined;

  constructor() {
    super();
    this.#root = this.attachShadow({ mode: "open" });
  }

  /** The chosen language. Setting it applies it (event reason `set`); a code not in `languages` is ignored. */
  get value(): string {
    return this.#lang;
  }

  set value(code: string) {
    const match = matchLanguage(code, this.#list);
    if (match !== undefined) this.#choose(match, "set");
  }

  /** The language codes the picker offers. */
  get languages(): readonly string[] {
    return this.#list;
  }

  get target(): Element | undefined {
    return this.#target;
  }

  set target(element: Element | undefined) {
    this.#aim(element);
  }

  /** Overrides the built-in language names, for example `{ fr: "Français (Canada)" }`. */
  set names(names: Record<string, string>) {
    this.#names = names;
    this.#render();
  }

  /** Overrides the built-in labels, for example `{ group: "Choose a language" }`. */
  set words(words: Partial<PickerWords>) {
    this.#words = words;
    this.#render();
  }

  connectedCallback(): void {
    if (!this.#styled) {
      adoptStyles(this.#root, STYLES, this.nonce);
      this.#styled = true;
    }
    this.#stop.push(watchScheme(this));
    const onResize = (): void => {
      const panel = this.#root.querySelector<HTMLElement>("#languages");
      const opener = this.#root.querySelector<HTMLElement>(".opener");
      if (opener !== null && panel?.matches(":popover-open")) this.#place(panel, opener);
    };
    window.addEventListener("resize", onResize);
    this.#stop.push(() => window.removeEventListener("resize", onResize));
    this.#list = parseLanguages(this.getAttribute("languages"));
    this.#aim(resolveTarget(this, this.getAttribute("target")));
    this.#lang = startingLanguage({
      list: this.#list,
      ...(this.hasAttribute("address") ? { search: globalThis.location?.search ?? "", addressKey: this.#addressKey() } : {}),
      ...(this.hasAttribute("storage") ? { storage: localStore(), storageKey: this.#storageKey() } : {}),
      value: this.getAttribute("value"),
      preferred: globalThis.navigator?.languages ?? [],
      current: this.#target?.getAttribute("lang") ?? null,
    });
    if (this.#target !== undefined) applyLanguage(this.#target, this.#lang);
    this.#render();
    this.#ready = true;
    // Fired after the page has had a chance to add listeners; `value` can be read at any time.
    queueMicrotask(() => {
      if (this.isConnected) this.#dispatch(undefined, "init");
    });
  }

  disconnectedCallback(): void {
    for (const stop of this.#stop.splice(0)) stop();
    this.#watching?.disconnect();
    this.#watching = undefined;
    this.#ready = false;
  }

  attributeChangedCallback(name: string, _old: string | null, value: string | null): void {
    if (!this.#ready) return;
    if (name === "languages") {
      this.#list = parseLanguages(value);
      const kept = matchLanguage(this.#lang, this.#list);
      if (kept !== this.#lang) this.#choose(kept ?? (this.#list[0] as string), "set");
      else this.#render();
    } else if (name === "value") {
      const match = matchLanguage(value, this.#list);
      if (match !== undefined) this.#choose(match, "set");
    } else if (name === "target") {
      this.#aim(resolveTarget(this, value));
      if (this.#target !== undefined) applyLanguage(this.#target, this.#lang);
    } else if (name === "inline") {
      this.#render();
    }
  }

  #addressKey(): string {
    return this.getAttribute("address-key") || LANGUAGE_ADDRESS_KEY;
  }

  #storageKey(): string {
    return this.getAttribute("storage") || LANGUAGE_STORAGE_KEY;
  }

  #aim(element: Element | undefined): void {
    // Taken out and put back, the element has the same target and no observer, so it needs a new one.
    if (element === this.#target && this.#watching !== undefined) return;
    this.#watching?.disconnect();
    this.#target = element;
    if (element === undefined) return;
    // If other code (a page script or another picker) sets the target's lang to one of our codes, this picker follows.
    this.#watching = new MutationObserver(() => {
      const held = matchLanguage(element.getAttribute("lang"), this.#list);
      if (held !== undefined && held !== this.#lang) {
        const previous = this.#lang;
        this.#lang = held;
        this.#render();
        this.#dispatch(previous, "external");
      }
    });
    this.#watching.observe(element, { attributes: true, attributeFilter: ["lang"] });
  }

  #choose(code: string, reason: "user" | "set"): void {
    const previous = this.#lang;
    if (this.#target !== undefined) applyLanguage(this.#target, code);
    this.#lang = code;
    this.#render();
    if (this.hasAttribute("address")) this.#address.set(this.#addressKey(), code);
    if (this.hasAttribute("storage")) remember(this.#storageKey(), code);
    if (code !== previous || reason === "user") this.#dispatch(previous, reason);
  }

  #render(): void {
    const language = languageOf(this.#lang);
    const words = wordsFor(language, this.#words);
    const compact = !this.hasAttribute("inline");
    let group = this.#root.querySelector<HTMLElement>(".group");
    if (group === null) {
      group = this.ownerDocument.createElement("div");
      group.className = "group";
      group.setAttribute("part", "group");
      group.setAttribute("role", "group");
      this.#root.append(group);
    }
    group.classList.toggle("seg", !compact);
    group.setAttribute("aria-label", words.group);
    group.lang = language;
    this.#renderFrame(group, language, words.group);
    const have = [...group.querySelectorAll<HTMLButtonElement>("button")];
    if (have.length !== this.#list.length || have.some((button, index) => button.dataset.v !== this.#list[index])) {
      group.replaceChildren(
        ...this.#list.map((code) => {
          const button = this.ownerDocument.createElement("button");
          button.type = "button";
          button.dataset.v = code;
          button.setAttribute("part", "button");
          button.addEventListener("click", () => {
            const panel = this.#root.querySelector<HTMLElement>("#languages");
            if (typeof panel?.hidePopover === "function" && panel.matches(":popover-open")) {
              panel.hidePopover();
              this.#root.querySelector<HTMLButtonElement>(".opener")?.focus();
            }
            this.#choose(code, "user");
          });
          return button;
        }),
      );
    }
    for (const button of group.querySelectorAll<HTMLButtonElement>("button")) {
      const code = button.dataset.v as string;
      const name = languageName(code, this.#names);
      if (compact) {
        button.removeAttribute("lang");
        const own = this.ownerDocument.createElement("span");
        own.lang = code;
        own.textContent = name;
        button.replaceChildren(own);
        if (englishName(code) !== name) {
          const english = this.ownerDocument.createElement("span");
          english.lang = "en";
          english.className = "english";
          english.textContent = englishName(code);
          button.append(english);
        }
      } else {
        button.lang = code;
        button.textContent = name;
      }
      button.setAttribute("aria-pressed", String(code === this.#lang));
      button.toggleAttribute("autofocus", compact && code === this.#lang);
    }
  }

  #renderFrame(group: HTMLElement, language: ReturnType<typeof languageOf>, label: string): void {
    let frame = this.#root.querySelector<HTMLElement>(".compact");
    if (this.hasAttribute("inline")) {
      if (frame !== null) {
        this.#root.append(group);
        frame.remove();
      }
      return;
    }
    if (frame === null) {
      frame = this.ownerDocument.createElement("div");
      frame.className = "compact";
      frame.innerHTML = `
        <button type="button" class="opener" lang="en" popovertarget="languages" aria-haspopup="dialog" aria-expanded="false">${GLOBE}<span></span></button>
        <div id="languages" popover role="dialog" aria-labelledby="language-title">
          <div class="head">
            <h2 id="language-title"><span lang="en">${WORDS.en.group}</span><span class="title-local"></span></h2>
          </div>
          <button type="button" class="close" popovertarget="languages" popovertargetaction="hide"></button>
        </div>`;
      const panel = frame.querySelector<HTMLElement>("#languages") as HTMLElement;
      const button = frame.querySelector<HTMLButtonElement>(".opener") as HTMLButtonElement;
      panel.addEventListener("beforetoggle", (event) => {
        if ((event as ToggleEvent).newState === "open") this.#place(panel, button);
      });
      panel.addEventListener("toggle", (event) => {
        const open = (event as ToggleEvent).newState === "open";
        button.setAttribute("aria-expanded", String(open));
        if (open) this.#place(panel, button);
      });
      panel.addEventListener("keydown", (event) => this.#onListKey(event, panel, button));
      panel.querySelector(".close")?.before(group);
      this.#root.append(frame);
    }
    const code = this.#lang.toUpperCase();
    const opener = frame.querySelector<HTMLButtonElement>(".opener");
    const text = frame.querySelector(".opener span");
    if (text !== null) text.textContent = code;
    opener?.setAttribute("aria-label", `${code}, ${WORDS.en.group}`);
    const local = frame.querySelector<HTMLElement>(".title-local");
    if (local !== null) {
      local.lang = language;
      local.textContent = label.trim() && label !== WORDS.en.group ? ` / ${label}` : "";
    }
    const close = frame.querySelector<HTMLButtonElement>(".close");
    if (close !== null) {
      close.lang = language;
      close.textContent = MENU_WORDS[language].close;
    }
  }

  /** Places the open list under its button with their right edges aligned, or above it if there is only room there, at least 8 px inside the window. The phone sheet is not moved. */
  #place(panel: HTMLElement, button: HTMLElement): void {
    panel.style.top = "";
    panel.style.left = "";
    if (window.matchMedia("(max-width: 700px)").matches) return;
    const at = button.getBoundingClientRect();
    const { clientWidth, clientHeight } = document.documentElement;
    const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
    const width = panel.offsetWidth || Math.min(24 * rem, clientWidth - 16);
    const height = panel.offsetHeight;
    const above = at.bottom + 8 + height > clientHeight && at.top - 8 - height >= 0;
    panel.style.left = `${Math.round(Math.max(8, Math.min(at.right, clientWidth - 8) - width) + window.scrollX)}px`;
    panel.style.top = `${Math.round((above ? at.top - 8 - height : at.bottom + 8) + window.scrollY)}px`;
  }

  // Escape is handled here because a menu around the picker also listens for it and would close instead of the list.
  #onListKey(event: KeyboardEvent, panel: HTMLElement, opener: HTMLButtonElement): void {
    const choices = [...panel.querySelectorAll<HTMLButtonElement>(".group button")];
    const at = choices.indexOf(this.#root.activeElement as HTMLButtonElement);
    let next: number;
    if (event.key === "ArrowDown") next = (at + 1) % choices.length;
    else if (event.key === "ArrowUp") next = (at < 0 ? choices.length : at + choices.length) - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = choices.length - 1;
    else if (event.key === "Escape") next = -1;
    else return;
    event.preventDefault();
    event.stopPropagation();
    if (next >= 0) choices[next % choices.length]?.focus();
    else {
      panel.hidePopover();
      opener.focus();
    }
  }

  #dispatch(previous: string | undefined, reason: LanguageChangeDetail["reason"]): void {
    if (this.#target === undefined) return;
    const detail: LanguageChangeDetail = { lang: this.#lang, previous, reason, target: this.#target };
    this.dispatchEvent(new CustomEvent<LanguageChangeDetail>(EVENT, { detail, bubbles: true, composed: true }));
  }
}
