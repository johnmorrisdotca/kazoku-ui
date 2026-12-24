// <kazoku-filter-bar>: the filters of a list. On a desktop each filter is a small chip that shows its choice ("Month: any", "Month: Jan", "Month: 2 chosen") and opens a checkbox menu (the menu-button
// pattern: Down opens it, the arrows, Home and End move, Space or Enter ticks and leaves it open, Escape closes it and returns to the chip). On a phone one Filters button, with a badge for the filters
// that are on, opens a bottom sheet with every filter as a row of toggle buttons. The page does the filtering: it listens for `kazoku-filterchange` and shows the matches.
import { createAddressWriter } from "../address-state/address.ts";
import { adoptStyles } from "../shared/adopt.ts";
import { followLanguage, languageFor, type Language } from "../shared/language.ts";
import { watchScheme } from "../shared/scheme.ts";
import { EVENT, TAG } from "./index.ts";
import { chipLabel, chipText, cleanValue, countActive, fill, groupLabel, optionLabel, readAddress, sameValue, toggleValue, writeAddress, type FilterGroup, type FilterValue } from "./model.ts";
import { STYLES } from "./styles.ts";
import { type FilterWords, wordsFor } from "./words.ts";

export { EVENT, TAG };

/** What the `kazoku-filterchange` event carries in `detail`. */
export interface FilterChangeDetail {
  /** The current choices by group id. Every group is present, with an empty list if nothing is chosen. */
  value: FilterValue;
}

/**
 * Properties: `groups` (`[{ id, label, labelJa?, chipLabel?, chipLabelJa?, options: [{ value, label, labelJa? }], multiple? }]`; a group takes one choice unless `multiple` is true; `chipLabel` and `chipLabelJa` are a shorter name for the desktop chip only; the sheet and the menu keep `label`), `value` (`{ [groupId]: string[] }`), `resultCount`
 * (the number on the sheet's "Show N" button) and `words` (overrides for the built-in labels). Attributes: `address` (keep the choices in the address, one key for each group id, values joined with commas, so
 * `?month=jan,feb`), `label` (the bar's name), `lang` (`en` or `ja`), `theme` (`light` or `dark`). The part does not filter or draw the page's list.
 */
export class FilterBarElement extends HTMLElement {
  static observedAttributes = ["lang", "label", "address"];

  #root: ShadowRoot;
  #groups: readonly FilterGroup[] = [];
  #value: FilterValue = {};
  #start: FilterValue = {};
  #count: number | undefined;
  #words: Partial<FilterWords> = {};
  #started = false;
  #styled = false;
  #writer = createAddressWriter({ delay: 0 });
  #stop: (() => void) | undefined;
  #open: HTMLElement | undefined;
  #ids = 0;

  constructor() {
    super();
    this.#root = this.attachShadow({ mode: "open" });
  }

  /** The filters. Setting them redraws the bar and keeps the choices that still exist. */
  get groups(): readonly FilterGroup[] {
    return this.#groups;
  }

  set groups(groups: readonly FilterGroup[]) {
    this.#groups = Array.isArray(groups) ? groups.slice() : [];
    const before = this.#value;
    this.#value = cleanValue(this.#groups, this.#value);
    if (!this.#started) {
      this.#begin();
      return;
    }
    this.#build();
    if (!sameValue(this.#groups, before, this.#value)) this.#changed();
  }

  /** The choices by group id. Reading gives a copy, so set the property to change it. Setting it drops values the groups do not allow, redraws, updates the address and fires a change event. */
  get value(): FilterValue {
    return cleanValue(this.#groups, this.#value);
  }

  set value(value: Readonly<Record<string, readonly string[] | undefined>>) {
    const before = this.#value;
    this.#value = this.#groups.length === 0 ? Object.fromEntries(Object.entries(value).map(([id, list]) => [id, [...(list ?? [])]])) : cleanValue(this.#groups, value);
    if (!this.#started) return;
    this.#paint();
    if (!sameValue(this.#groups, before, this.#value)) this.#changed();
  }

  /** The number of results for the current choices, shown on the sheet's "Show N" button; `undefined` gives a button with no number. */
  get resultCount(): number | undefined {
    return this.#count;
  }

  set resultCount(count: number | undefined) {
    this.#count = typeof count === "number" && Number.isFinite(count) ? count : undefined;
    this.#paint();
  }

  /** Overrides the built-in labels. */
  set words(words: Partial<FilterWords>) {
    this.#words = words;
    this.#build();
  }

  connectedCallback(): void {
    if (!this.#styled) {
      const outer = this.getRootNode();
      adoptStyles(this.#root, STYLES, this.nonce || (outer instanceof ShadowRoot ? (outer.host as HTMLElement).nonce : "") || "");
      this.#styled = true;
    }
    const stopScheme = watchScheme(this);
    const stopLanguage = followLanguage(this, () => this.#build());
    const outside = (event: Event): void => {
      if (this.#open !== undefined && !event.composedPath().includes(this.#open)) this.#close(false);
    };
    this.ownerDocument.addEventListener("click", outside);
    this.#stop = (): void => {
      stopScheme();
      stopLanguage();
      this.ownerDocument.removeEventListener("click", outside);
    };
    this.#begin();
  }

  disconnectedCallback(): void {
    this.#stop?.();
    this.#stop = undefined;
    this.#writer.cancel();
    this.#open = undefined;
    this.#started = false;
  }

  attributeChangedCallback(name: string): void {
    if (!this.#started) return;
    if (name === "address") this.#write();
    else this.#build();
  }

  /** Starts once the element is in the page and has groups: reads the address, draws the bar and fires `init` after the page has had a chance to add listeners. */
  #begin(): void {
    if (!this.isConnected || this.#started || this.#groups.length === 0) return;
    this.#started = true;
    this.#value = cleanValue(this.#groups, this.#value);
    this.#start = this.#value;
    if (this.hasAttribute("address")) this.#value = cleanValue(this.#groups, { ...this.#value, ...readAddress(this.#groups, globalThis.location?.search ?? "") });
    this.#build();
    queueMicrotask(() => {
      if (this.#started) this.#dispatch();
    });
  }

  #language(): Language {
    return languageFor(this);
  }

  #labels(): FilterWords {
    return wordsFor(this.#language(), this.#words);
  }

  #el<K extends keyof HTMLElementTagNameMap>(tag: K, className = "", text?: string): HTMLElementTagNameMap[K] {
    const node = this.ownerDocument.createElement(tag);
    if (className !== "") node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  #button(className: string, text?: string): HTMLButtonElement {
    const button = this.#el("button", className, text);
    button.type = "button";
    return button;
  }

  #items(menu: Element): HTMLButtonElement[] {
    return [...menu.querySelectorAll<HTMLButtonElement>(".item")];
  }

  #close(focusChip: boolean): void {
    const chip = this.#open;
    if (chip === undefined) return;
    this.#open = undefined;
    chip.querySelector(".menu")?.toggleAttribute("hidden", true);
    const button = chip.querySelector<HTMLButtonElement>(".chip-button");
    button?.setAttribute("aria-expanded", "false");
    if (focusChip) button?.focus();
  }

  #openMenu(chip: HTMLElement, focus: "first" | "last" | "none"): void {
    if (this.#open !== undefined && this.#open !== chip) this.#close(false);
    this.#open = chip;
    const menu = chip.querySelector<HTMLElement>(".menu");
    if (menu === null) return;
    menu.hidden = false;
    chip.querySelector(".chip-button")?.setAttribute("aria-expanded", "true");
    // A menu that would overflow the right edge of the page opens to the left of its chip.
    menu.classList.remove("right");
    if (menu.getBoundingClientRect().right > this.ownerDocument.documentElement.clientWidth - 8) menu.classList.add("right");
    const list = this.#items(menu);
    if (focus !== "none") (focus === "first" ? list[0] : list[list.length - 1])?.focus();
  }

  #chip(group: FilterGroup, language: Language): HTMLElement {
    const id = `menu-${this.#ids++}`;
    const chip = this.#el("div", "chip");
    chip.dataset.group = group.id;
    chip.setAttribute("part", "chip");
    const button = this.#button("chip-button");
    button.setAttribute("part", "chip-button");
    button.setAttribute("aria-haspopup", "menu");
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", id);
    const colon = this.#el("span", "", ": ");
    colon.setAttribute("aria-hidden", "true");
    button.append(this.#el("span", "chip-name", chipLabel(group, language)), colon, this.#el("span", "chip-value"));
    const menu = this.#el("div", `menu${group.options.length > 6 ? " grid" : ""}`);
    menu.id = id;
    menu.hidden = true;
    menu.setAttribute("part", "menu");
    menu.setAttribute("role", "menu");
    menu.setAttribute("aria-label", groupLabel(group, language));
    for (const option of group.options) {
      const item = this.#button("item", optionLabel(option, language));
      item.setAttribute("part", "item");
      item.setAttribute("role", "menuitemcheckbox");
      item.setAttribute("aria-checked", "false");
      item.tabIndex = -1;
      item.dataset.value = option.value;
      item.addEventListener("click", () => this.#tick(group, option.value));
      menu.append(item);
    }
    button.addEventListener("click", (event) => {
      if (this.#open === chip) this.#close(false);
      else this.#openMenu(chip, event.detail === 0 ? "first" : "none");
    });
    button.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        this.#openMenu(chip, event.key === "ArrowDown" ? "first" : "last");
      }
    });
    chip.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && this.#open === chip) {
        event.preventDefault();
        this.#close(true);
      } else if (event.key === "Tab" && this.#open === chip) this.#close(false);
    });
    menu.addEventListener("keydown", (event) => {
      const list = this.#items(menu);
      const at = list.indexOf(this.#root.activeElement as HTMLButtonElement);
      const go = (index: number): void => {
        event.preventDefault();
        list[(index + list.length) % list.length]?.focus();
      };
      if (event.key === "ArrowDown" || event.key === "ArrowRight") go(at + 1);
      else if (event.key === "ArrowUp" || event.key === "ArrowLeft") go(at - 1);
      else if (event.key === "Home") go(0);
      else if (event.key === "End") go(list.length - 1);
    });
    chip.addEventListener("focusout", (event) => {
      // Safari does not focus a clicked button, so losing focus with no relatedTarget does not count as leaving; the outside-click handler covers clicks.
      const to = event.relatedTarget as Node | null;
      if (this.#open === chip && to !== null && !chip.contains(to)) this.#close(false);
    });
    chip.append(button, menu);
    return chip;
  }

  #sheet(language: Language, words: FilterWords): HTMLDialogElement {
    const sheet = this.#el("dialog", "sheet");
    sheet.setAttribute("part", "sheet");
    sheet.setAttribute("aria-labelledby", "sheet-title");
    const title = this.#el("h2", "sheet-title", this.getAttribute("label") || words.filters);
    title.id = "sheet-title";
    const close = this.#button("close", words.close);
    close.setAttribute("part", "close");
    close.addEventListener("click", () => sheet.close());
    const head = this.#el("div", "sheet-head");
    head.append(title, close);
    const body = this.#el("div", "sheet-body");
    for (const group of this.#groups) {
      const row = this.#el("div", "row");
      const name = this.#el("span", "row-name", groupLabel(group, language));
      name.id = `row-${this.#ids++}`;
      const choices = this.#el("span", "choices");
      choices.setAttribute("role", "group");
      choices.setAttribute("aria-labelledby", name.id);
      choices.dataset.group = group.id;
      for (const option of group.options) {
        const choice = this.#button("choice", optionLabel(option, language));
        choice.setAttribute("part", "choice");
        choice.setAttribute("aria-pressed", "false");
        choice.dataset.value = option.value;
        choice.addEventListener("click", () => this.#tick(group, option.value));
        choices.append(choice);
      }
      row.append(name, choices);
      body.append(row);
    }
    const clear = this.#button("clear", words.clear);
    clear.setAttribute("part", "clear");
    const show = this.#button("show");
    clear.addEventListener("click", () => {
      this.#set({});
      show.focus();
    });
    show.setAttribute("part", "show");
    show.addEventListener("click", () => sheet.close());
    const foot = this.#el("div", "sheet-foot");
    foot.append(clear, show);
    sheet.append(head, body, foot);
    sheet.addEventListener("click", (event) => {
      if (event.target === sheet) sheet.close();
    });
    sheet.addEventListener("close", () => this.#root.querySelector<HTMLElement>(".opener")?.focus());
    return sheet;
  }

  /** Redraws the whole bar: the groups, their labels and the sheet. */
  #build(): void {
    if (!this.#started) return;
    this.#open = undefined;
    const language = this.#language();
    const words = this.#labels();
    const bar = this.#el("div", "bar");
    bar.setAttribute("part", "bar");
    bar.setAttribute("role", "group");
    bar.setAttribute("aria-label", this.getAttribute("label") || words.filters);
    const chips = this.#el("div", "chips");
    chips.setAttribute("part", "chips");
    chips.append(...this.#groups.map((group) => this.#chip(group, language)));
    const opener = this.#button("opener");
    opener.setAttribute("part", "opener");
    opener.setAttribute("aria-haspopup", "dialog");
    opener.addEventListener("click", () => {
      this.#close(false);
      this.#root.querySelector<HTMLDialogElement>(".sheet")?.showModal();
    });
    bar.append(chips, opener);
    this.#root.replaceChildren(bar, this.#sheet(language, words));
    this.#paint();
  }

  /** Updates the chosen state in place, so focus does not move. */
  #paint(): void {
    if (!this.#started || this.#root.querySelector(".sheet") === null) return;
    const language = this.#language();
    const words = this.#labels();
    for (const group of this.#groups) {
      const on = this.#value[group.id] ?? [];
      const chip = this.#root.querySelector<HTMLElement>(`.chip[data-group="${CSS.escape(group.id)}"]`);
      if (chip !== null) {
        const text = chip.querySelector(".chip-value");
        if (text !== null) text.textContent = chipText(group, on, language, words);
        chip.classList.toggle("on", on.length > 0);
        for (const item of chip.querySelectorAll<HTMLElement>(".item")) item.setAttribute("aria-checked", String(on.includes(item.dataset.value ?? "")));
      }
      for (const choice of this.#root.querySelectorAll<HTMLElement>(`.choices[data-group="${CSS.escape(group.id)}"] .choice`)) choice.setAttribute("aria-pressed", String(on.includes(choice.dataset.value ?? "")));
    }
    const active = countActive(this.#groups, this.#value);
    const opener = this.#root.querySelector<HTMLButtonElement>(".opener");
    const show = this.#root.querySelector(".show");
    const clear = this.#root.querySelector<HTMLButtonElement>(".clear");
    if (opener === null || show === null || clear === null) return;
    const name = this.getAttribute("label") || words.filters;
    opener.replaceChildren(this.ownerDocument.createTextNode(name));
    if (active > 0) {
      const badge = this.#el("span", "badge", String(active));
      badge.setAttribute("aria-hidden", "true");
      opener.append(badge);
    }
    opener.setAttribute("aria-label", active > 0 ? `${name}, ${fill(words.active, active)}` : name);
    opener.classList.toggle("on", active > 0);
    show.textContent = this.#count === undefined ? words.showResults : fill(words.show, this.#count);
    clear.disabled = active === 0;
  }

  #tick(group: FilterGroup, option: string): void {
    this.#set({ ...this.#value, [group.id]: toggleValue(group, this.#value[group.id] ?? [], option) });
  }

  #set(value: Readonly<Record<string, readonly string[] | undefined>>): void {
    this.#value = cleanValue(this.#groups, value);
    this.#paint();
    this.#write();
    this.#dispatch();
  }

  #write(): void {
    if (!this.hasAttribute("address")) return;
    const groups = this.#groups;
    const value = this.#value;
    const start = this.#start;
    this.#writer.write((search) => writeAddress(search, groups, value, start));
  }

  #changed(): void {
    this.#write();
    this.#dispatch();
  }

  #dispatch(): void {
    this.dispatchEvent(new CustomEvent<FilterChangeDetail>(EVENT, { detail: { value: this.value }, bubbles: true, composed: true }));
  }
}
