// <kazoku-wide-toggle>: a button that switches a page between Normal and Wide (theatre mode, as YouTube has it). It writes `data-wide="on"` on a target (the page's <html> by default),
// keeps the choice in the address (`?wide=on`) and optionally in localStorage, handles the T key, and fires a `kazoku-widechange` event and a window `resize`, so a view
// redraws at its new size. The page's CSS does the layout (`wideCss()` provides one); the element only sets the attribute.
import { createAddressState } from "../address-state/address.ts";
import { EVENT as LANGUAGE_EVENT } from "../language-picker/index.ts";
import { adoptStyles } from "../shared/adopt.ts";
import { followLanguage } from "../shared/language.ts";
import { watchScheme } from "../shared/scheme.ts";
import { localStore, remember } from "../shared/store.ts";
import { resolveTarget } from "../shared/target.ts";
import { EVENT, TAG } from "./index.ts";
import { STYLES } from "./styles.ts";
import { applyWide, isTyping, parseWide, readWide, WIDE_ADDRESS_KEY, WIDE_STORAGE_KEY, wideOf } from "./wide.ts";
import { languageOf, type Language, type WideWords, wordsFor } from "./words.ts";

export { EVENT, TAG };

/** The `detail` of the `kazoku-widechange` event. */
export interface WideChangeDetail {
  /** Whether the page is wide now. */
  wide: boolean;
  /** `init`, `user` (the button), `key` (the T key), `set` (the `value` property or attribute) or `external` (something else wrote the target's `data-wide`). */
  reason: "init" | "user" | "key" | "set" | "external";
  /** The element that gets `data-wide`. */
  target: Element;
}

const ICON = {
  wide: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v12H3zM5 8v8h14V8z" fill-rule="evenodd"/></svg>',
  normal: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 6h10v12H7zM9 8v8h6V8z" fill-rule="evenodd"/></svg>',
};

/**
 * Attributes: `value` (`on` or `off`; the choice), `target` (a CSS selector for the element that gets `data-wide`; the page's <html> by default), `address` (keep the choice in `?wide=`, or the key
 * `address-key` names), `storage` (also remember it in localStorage under that key; a bare `storage` uses `kazoku-wide`), `keys` (`off` turns the T key off), `resize` (`off` stops the window
 * `resize` event after a change), `lang` (`en` or `ja`), `theme` (`light` or `dark`: its own appearance; otherwise the page's). The starting choice comes from the first of: the address, the store, `value`,
 * then the target's current value. On a phone the toggle is hidden, because the layout is already one column.
 */
export class WideToggleElement extends HTMLElement {
  static observedAttributes = ["value", "target", "lang"];

  #root: ShadowRoot;
  #wide = false;
  #picked = false;
  #connected = false;
  #target: Element | undefined;
  #words: Partial<WideWords> = {};
  #ready = false;
  #styled = false;
  #address = createAddressState({ delay: 0 });
  #stop: (() => void)[] = [];
  #watching: MutationObserver | undefined;

  constructor() {
    super();
    this.#root = this.attachShadow({ mode: "open" });
  }

  /** Whether the page is wide. Setting it applies it (event reason `set`). */
  get wide(): boolean {
    return this.#wide;
  }

  set wide(next: boolean) {
    this.#choose(Boolean(next), "set");
  }

  /** The element that gets `data-wide`. */
  get target(): Element | undefined {
    return this.#target;
  }

  set target(element: Element | undefined) {
    this.#aim(element);
  }

  /** Overrides the built-in labels, for example `{ wide: "Theatre" }`. */
  set words(words: Partial<WideWords>) {
    this.#words = words;
    this.#render();
  }

  /** Switches between Normal and Wide, like the button. */
  toggle(): void {
    this.#choose(!this.#wide, "user");
  }

  connectedCallback(): void {
    if (!this.#styled) {
      adoptStyles(this.#root, STYLES, this.nonce);
      this.#styled = true;
    }
    this.#stop.push(watchScheme(this));
    this.#stop.push(followLanguage(this, () => this.#render()));
    // A language picker with another target reports changes with an event, not through <html lang>.
    const onLanguage = (): void => this.#render();
    this.ownerDocument.addEventListener(LANGUAGE_EVENT, onLanguage);
    this.#stop.push(() => this.ownerDocument.removeEventListener(LANGUAGE_EVENT, onLanguage));
    this.#resolveTarget();
    const target = this.#target;
    const remembered = readWide({
      ...(this.hasAttribute("address") ? { search: globalThis.location?.search ?? "", addressKey: this.#addressKey() } : {}),
      ...(this.hasAttribute("storage") ? { storage: localStore(), storageKey: this.#storageKey() } : {}),
    });
    this.#wide = remembered ?? (this.#picked && !this.#connected ? this.#wide : undefined) ?? parseWide(this.getAttribute("value")) ?? (target !== undefined ? wideOf(target) : false);
    if (target !== undefined) applyWide(target, this.#wide);
    this.#render();
    const onKey = (event: KeyboardEvent): void => {
      if (this.getAttribute("keys") === "off" || event.defaultPrevented || event.repeat || event.key.toLowerCase() !== "t") return;
      const origin = (event.composedPath?.()[0] ?? event.target) as Element | null;
      if (isTyping(origin instanceof Element ? origin : null, event)) return;
      this.#choose(!this.#wide, "key");
    };
    this.ownerDocument.addEventListener("keydown", onKey);
    this.#stop.push(() => this.ownerDocument.removeEventListener("keydown", onKey));
    this.#ready = true;
    this.#connected = true;
    // Fired after the page has had a chance to add listeners; `wide` can be read at any time.
    queueMicrotask(() => {
      if (this.isConnected) this.#dispatch("init");
    });
  }

  disconnectedCallback(): void {
    for (const stop of this.#stop.splice(0)) stop();
    this.#watching?.disconnect();
    this.#watching = undefined;
    this.#ready = false;
  }

  attributeChangedCallback(name: string, _old: string | null, value: string | null): void {
    if (!this.#ready) {
      // Set while the toggle is out of the page, the attribute is newer than an earlier choice.
      if (name === "value") this.#picked = false;
      return;
    }
    if (name === "value") {
      const wide = parseWide(value);
      if (wide !== undefined) this.#choose(wide, "set");
    } else if (name === "target") {
      this.#resolveTarget();
      if (this.#target !== undefined) applyWide(this.#target, this.#wide);
    } else this.#render();
  }

  #addressKey(): string {
    return this.getAttribute("address-key") || WIDE_ADDRESS_KEY;
  }

  #storageKey(): string {
    return this.getAttribute("storage") || WIDE_STORAGE_KEY;
  }

  #resolveTarget(): void {
    this.#aim(resolveTarget(this, this.getAttribute("target")));
  }

  #aim(element: Element | undefined): void {
    // Taken out and put back, the element has the same target and no observer, so it needs a new one.
    if (element === this.#target && this.#watching !== undefined) return;
    this.#watching?.disconnect();
    this.#target = element;
    if (element === undefined) return;
    // If other code (a page's button or another toggle) changes the target's data-wide, this toggle follows.
    this.#watching = new MutationObserver(() => {
      const held = wideOf(element);
      if (held !== this.#wide) {
        this.#wide = held;
        this.#render();
        this.#dispatch("external");
      }
    });
    this.#watching.observe(element, { attributes: true, attributeFilter: ["data-wide"] });
  }

  #choose(wide: boolean, reason: "user" | "key" | "set"): void {
    if (this.#target !== undefined) applyWide(this.#target, wide);
    const changed = wide !== this.#wide;
    this.#wide = wide;
    this.#picked = true;
    this.#render();
    if (this.hasAttribute("address")) this.#address.set(this.#addressKey(), wide ? "on" : null);
    if (this.hasAttribute("storage")) remember(this.#storageKey(), wide ? "on" : "off");
    if (changed || reason !== "set") this.#dispatch(reason);
  }

  #language(): Language {
    return languageOf(this.getAttribute("lang") ?? this.closest("[lang]")?.getAttribute("lang") ?? this.ownerDocument.documentElement.lang);
  }

  #render(): void {
    const language = this.#language();
    const words = wordsFor(language, this.#words);
    let button = this.#root.querySelector<HTMLButtonElement>("button");
    if (button === null) {
      button = this.ownerDocument.createElement("button");
      button.type = "button";
      button.setAttribute("part", "button");
      button.setAttribute("aria-keyshortcuts", "T");
      button.addEventListener("click", () => this.toggle());
      this.#root.append(button);
    }
    // The button's name is the action a press performs, so there is no aria-pressed that could contradict it.
    const label = this.#wide ? words.normal : words.wide;
    button.innerHTML = `${this.#wide ? ICON.normal : ICON.wide}<span class="t"></span>`;
    (button.querySelector(".t") as HTMLElement).textContent = label;
    button.setAttribute("lang", language);
    button.title = `${label} (T)`;
    button.dataset.wide = this.#wide ? "on" : "off";
  }

  #dispatch(reason: WideChangeDetail["reason"]): void {
    if (this.#target === undefined) return;
    const detail: WideChangeDetail = { wide: this.#wide, reason, target: this.#target };
    this.dispatchEvent(new CustomEvent<WideChangeDetail>(EVENT, { detail, bubbles: true, composed: true }));
    // Views that size themselves listen for window resize; by the next frame the new layout is in place.
    const view = this.ownerDocument.defaultView;
    if (reason !== "init" && this.getAttribute("resize") !== "off" && view !== null) view.requestAnimationFrame(() => view.dispatchEvent(new Event("resize")));
  }
}
