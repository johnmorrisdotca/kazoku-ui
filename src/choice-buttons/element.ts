// <kazoku-choice-buttons>: a group of buttons that replaces a drop-down, with every option visible at once. It is a radio group (one tab stop, the arrow keys, Home and End
// move the choice). The buttons are at least 48 px, span the width and wrap on a phone, each with a label in English or Japanese and, if the page gives one, a small picture. The choice is
// the `value` (an attribute, a property and optionally the address), and every change fires a `kazoku-choicechange` event. The page applies the choice itself.
import { applyParams, createAddressWriter, readParam } from "../address-state/address.ts";
import { adoptStyles } from "../shared/adopt.ts";
import { followLanguage, languageFor } from "../shared/language.ts";
import { watchScheme } from "../shared/scheme.ts";
import { CHOICE_ADDRESS_KEY, type ChoiceOption, EVENT, labelOf, moveChoice, parseOptions, pickValue, startValue, TAG } from "./choices.ts";
import { STYLES } from "./styles.ts";
import { type ChoiceWords, type Language, wordsFor } from "./words.ts";

export { EVENT, TAG };

/** What the `kazoku-choicechange` event carries in `detail`. */
export interface ChoiceChangeDetail {
  /** The current value: one of the options' values. */
  value: string;
  /** `init` (once, at startup), `user` (a button or a key) or `set` (the `value` property or attribute, or new options that do not include the choice). */
  reason: "init" | "user" | "set";
}

const SVG_NS = "http://www.w3.org/2000/svg";

/** Builds an SVG picture from markup by parsing a fragment (never innerHTML). Scripts, `foreignObject`, event handlers and `javascript:` links are removed. Returns `null` if the text is not SVG. */
function pictureFrom(doc: Document, markup: string): SVGElement | null {
  const text = /\bxmlns\s*=/.test(markup) ? markup : markup.replace(/^\s*<svg\b/i, `<svg xmlns="${SVG_NS}"`);
  const parsed = new DOMParser().parseFromString(text, "image/svg+xml");
  const root = parsed.documentElement;
  if (root.localName !== "svg" || root.namespaceURI !== SVG_NS || parsed.querySelector("parsererror") !== null) return null;
  const svg = doc.importNode(root, true) as unknown as SVGElement;
  for (const bad of svg.querySelectorAll("script, foreignObject")) bad.remove();
  for (const node of [svg, ...svg.querySelectorAll("*")]) {
    for (const attribute of [...node.attributes]) {
      if (/^on/i.test(attribute.name) || (/href$/i.test(attribute.name) && /^\s*javascript:/i.test(attribute.value))) node.removeAttribute(attribute.name);
    }
  }
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  return svg;
}

/**
 * Attributes: `value` (the selected value; sets the starting choice and follows the user's choice; defaults to the first option), `label` (the group's name, shown above the buttons and read by a screen
 * reader; "Choice" or 選択 by default), `no-label` (hides the name visually), `layout` (`row`, the default, puts a picture beside its label; `tiles` stacks it over), `address` (keep the choice in
 * the address under `address-key`, else `name`, else `choice`; the starting value is left out of the address), `lang` (`en` or `ja`), `theme` (`light` or `dark`).
 * Options come from child `<option value="2d" data-label-ja="2次元">2D</option>` elements (the text is the English label), or from the `options` property, which wins.
 */
export class ChoiceButtonsElement extends HTMLElement {
  static observedAttributes = ["value", "label", "lang"];

  #root: ShadowRoot;
  #own: ChoiceOption[] | null = null;
  #icons: Record<string, string> = {};
  #options: ChoiceOption[] = [];
  #value = "";
  #start = "";
  #ready = false;
  #styled = false;
  #words: Partial<ChoiceWords> = {};
  #pictures = new WeakMap<Element, string>();
  #writer = createAddressWriter({ delay: 0 });
  #stop: (() => void) | undefined;
  #watching: MutationObserver | undefined;
  #reflecting = false;

  constructor() {
    super();
    this.#root = this.attachShadow({ mode: "open" });
  }

  /** The value of the button that is on. Setting a value that is not an option does nothing. */
  get value(): string {
    return this.#value;
  }

  set value(next: string) {
    if (!this.#ready) this.setAttribute("value", String(next));
    else {
      const value = pickValue(String(next), this.#options);
      if (value !== undefined) this.#choose(value, "set");
    }
  }

  /** The options, as `{ value, label, labelJa?, icon? }`. Setting a list replaces the child `<option>` elements; setting `null` brings them back. The choice stays if it is still an option; otherwise the first option is selected. */
  get options(): readonly ChoiceOption[] {
    return this.#options;
  }

  set options(list: readonly ChoiceOption[] | null) {
    this.#own = list === null ? null : parseOptions(list);
    this.#refresh();
  }

  /**
   * Pictures by value, as SVG markup: `{ "2d": "<svg viewBox=...>...</svg>" }`. The markup is parsed as an SVG fragment and its nodes are imported (never `innerHTML`); scripts, `foreignObject`, event
   * handlers and `javascript:` links are dropped. The page is responsible for the markup: pass only SVG it wrote itself. An option's `icon` takes priority over this.
   */
  get icons(): Readonly<Record<string, string>> {
    return this.#icons;
  }

  set icons(icons: Record<string, string> | null) {
    this.#icons = icons ?? {};
    this.#render();
  }

  /** Overrides the built-in labels, for example `{ group: "View" }`. */
  set words(words: Partial<ChoiceWords>) {
    this.#words = words;
    this.#render();
  }

  connectedCallback(): void {
    if (!this.#styled) {
      adoptStyles(this.#root, STYLES, this.nonce || "");
      this.#styled = true;
    }
    const stopScheme = watchScheme(this);
    const stopLanguage = followLanguage(this, () => this.#render());
    this.#stop = (): void => {
      stopScheme();
      stopLanguage();
    };
    this.#options = this.#gather();
    this.#start = startValue(this.getAttribute("value"), this.#options);
    const kept = this.hasAttribute("address") ? pickValue(readParam(this.#key(), globalThis.location?.search ?? ""), this.#options) : undefined;
    this.#value = kept ?? this.#start;
    this.#render();
    this.#ready = true;
    // Child elements may be added after this element connects (by a framework, or while the page is still parsing), so the options are updated when they are.
    this.#watching = new MutationObserver(() => this.#refresh());
    this.#watching.observe(this, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["value", "data-label-ja"] });
    // Fired after the page has had a chance to add listeners; `value` can be read at any time.
    queueMicrotask(() => {
      if (this.isConnected) this.#dispatch("init");
    });
  }

  disconnectedCallback(): void {
    this.#stop?.();
    this.#stop = undefined;
    this.#watching?.disconnect();
    this.#watching = undefined;
    this.#writer.cancel();
    this.#ready = false;
  }

  attributeChangedCallback(name: string, _old: string | null, value: string | null): void {
    if (!this.#ready || this.#reflecting) return;
    if (name === "value") {
      const next = pickValue(value, this.#options);
      if (next !== undefined) this.#choose(next, "set");
    } else this.#render();
  }

  #key(): string {
    return this.getAttribute("address-key") || this.getAttribute("name") || CHOICE_ADDRESS_KEY;
  }

  /** The current options: from the property, else from the child `<option>` elements. */
  #gather(): ChoiceOption[] {
    if (this.#own !== null) return this.#own;
    return parseOptions([...this.querySelectorAll(":scope > option")].map((child) => ({ value: child.getAttribute("value") ?? child.textContent?.trim(), label: child.textContent, labelJa: child.getAttribute("data-label-ja") })));
  }

  /** Reads the options again. If the choice is no longer an option, falls back to the starting value, or the first. */
  #refresh(): void {
    if (!this.#ready) return;
    const options = this.#gather();
    const same = options.length === this.#options.length && options.every((option, i) => JSON.stringify(option) === JSON.stringify(this.#options[i]));
    if (same) return;
    this.#options = options;
    this.#start = startValue(this.#start, options);
    const kept = pickValue(this.#value, options) ?? this.#start;
    const moved = kept !== this.#value;
    this.#value = kept;
    this.#render();
    if (moved) {
      this.#reflect();
      this.#dispatch("set");
    }
  }

  #choose(next: string, reason: "user" | "set"): void {
    if (next === this.#value) return;
    this.#value = next;
    this.#render();
    this.#reflect();
    if (this.hasAttribute("address")) {
      const key = this.#key();
      this.#writer.write((search) => applyParams(search, { [key]: next }, { [key]: this.#start }));
    }
    this.#dispatch(reason);
  }

  /** Keeps the `value` attribute in step with the choice, so the page and frameworks that watch attributes see it. */
  #reflect(): void {
    if (this.getAttribute("value") === this.#value) return;
    this.#reflecting = true;
    this.setAttribute("value", this.#value);
    this.#reflecting = false;
  }

  #render(): void {
    const language: Language = languageFor(this);
    const group = this.getAttribute("label") || wordsFor(language, this.#words).group;
    const doc = this.ownerDocument;
    let box = this.#root.querySelector<HTMLElement>(".group");
    if (box === null) {
      const label = doc.createElement("span");
      label.className = "lbl";
      label.setAttribute("part", "label");
      label.setAttribute("aria-hidden", "true");
      box = doc.createElement("div");
      box.className = "group";
      box.setAttribute("part", "group");
      box.setAttribute("role", "radiogroup");
      this.#root.append(label, box);
      box.addEventListener("click", (event) => {
        const button = (event.target as Element).closest<HTMLButtonElement>("button[data-v]");
        if (button !== null) this.#choose(button.dataset["v"] as string, "user");
      });
      box.addEventListener("keydown", (event) => this.#onKey(event));
    }
    const label = this.#root.querySelector<HTMLElement>(".lbl");
    if (label !== null && label.textContent !== group) label.textContent = group;
    box.setAttribute("aria-label", group);
    const stale = [...box.querySelectorAll<HTMLButtonElement>("button")];
    const same = stale.length === this.#options.length && stale.every((button, i) => button.dataset["v"] === this.#options[i]?.value);
    if (!same) {
      box.replaceChildren(
        ...this.#options.map((option) => {
          const button = doc.createElement("button");
          button.type = "button";
          button.dataset["v"] = option.value;
          button.setAttribute("role", "radio");
          button.setAttribute("part", "button");
          const pic = doc.createElement("span");
          pic.className = "pic";
          pic.setAttribute("part", "icon");
          pic.setAttribute("aria-hidden", "true");
          const text = doc.createElement("span");
          text.className = "txt";
          text.setAttribute("part", "text");
          button.append(pic, text);
          return button;
        }),
      );
    }
    for (const button of box.querySelectorAll<HTMLButtonElement>("button")) {
      const option = this.#options.find((candidate) => candidate.value === button.dataset["v"]) as ChoiceOption;
      const text = labelOf(option, language);
      const span = button.querySelector<HTMLElement>(".txt") as HTMLElement;
      if (span.textContent !== text) span.textContent = text;
      if (option.labelJa !== undefined && language === "ja") button.setAttribute("lang", "ja");
      else button.removeAttribute("lang");
      this.#draw(button.querySelector<HTMLElement>(".pic") as HTMLElement, option.icon ?? this.#icons[option.value] ?? "");
      const on = option.value === this.#value;
      button.setAttribute("aria-checked", String(on));
      button.tabIndex = on ? 0 : -1;
    }
  }

  /** Puts the picture for `markup` in `pic`, or empties it. A picture already drawn from the same markup is not redrawn. */
  #draw(pic: HTMLElement, markup: string): void {
    if (this.#pictures.get(pic) === markup) return;
    this.#pictures.set(pic, markup);
    const svg = markup === "" ? null : pictureFrom(this.ownerDocument, markup);
    if (svg === null) pic.replaceChildren();
    else pic.replaceChildren(svg);
    pic.hidden = svg === null;
  }

  #onKey(event: KeyboardEvent): void {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const next = moveChoice(event.key, this.#options.map((option) => option.value), this.#value);
    if (next === undefined) return;
    event.preventDefault();
    this.#choose(next, "user");
    for (const button of this.#root.querySelectorAll<HTMLButtonElement>("button")) if (button.dataset["v"] === next) button.focus();
  }

  #dispatch(reason: ChoiceChangeDetail["reason"]): void {
    this.dispatchEvent(new CustomEvent<ChoiceChangeDetail>(EVENT, { detail: { value: this.#value, reason }, bubbles: true, composed: true }));
  }
}
