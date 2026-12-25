// <kazoku-detail-view>: a full-screen view of one item. The page puts the item's drawing in the `subject` slot and its player in `player`, the name in `title`, a line under it in
// `subtitle`, small marks in `badge`, and one child with slot="tab" for each section (data-tab, data-label, data-label-ja). The element lays them out (two panes on a wide screen or
// one column with a sticky small subject on a phone), draws the tabs, handles the keys (← → for the neighbouring item, Esc to close; arrows, Home and End on the tabs) and fires events.
// It does not draw the item or change the address: a page that keeps `?open=` in the address updates it from the events.
import { EVENT as LANGUAGE_EVENT } from "../language-picker/index.ts";
import { adoptStyles } from "../shared/adopt.ts";
import { followLanguage, type Language } from "../shared/language.ts";
import { watchScheme } from "../shared/scheme.ts";
import { chooseTab, COLLAPSED_PX, EVENT_CHANGE, EVENT_CLOSE, EVENT_STEP, EVENT_TAB, keepsKey, nextTab, PHONE_MAX_WIDTH_PX, squareIn, stepOf, subjectSize, SUBJECT_PROPERTIES, TAG, tabsOf, type TabInfo } from "./index.ts";
import { STYLES } from "./styles.ts";
import { languageOf, type DetailViewWords, wordsFor } from "./words.ts";

export { TAG };

/** The detail of `kazoku-detailclose`: how the close was requested. Cancel the event to keep the view open. */
export interface DetailCloseDetail {
  reason: "button" | "key";
}

/** The detail of `kazoku-detailstep`: -1 for the previous item, 1 for the next. */
export interface DetailStepDetail {
  step: -1 | 1;
  reason: "button" | "key";
}

/** The detail of `kazoku-detailtab`: the tab now shown. */
export interface DetailTabDetail {
  tab: string;
  reason: "user" | "key" | "set";
}

/** The detail of `kazoku-detailchange`: whether the view is now open. */
export interface DetailChangeDetail {
  open: boolean;
}

const ICON = {
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  previous: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg>',
  next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5L16 12l-6.5 6.5"/></svg>',
};

/**
 * Attributes: `open` (shown, full screen; the rest of the page is inert while it is), `tab` (the tab shown), `has-prev` and `has-next` (there is an item that way, which enables the buttons and the ← → keys),
 * `label` (the view's name for a screen reader when there is no title), `lang` (`en` or `ja`; else the page's), `theme` (`light` or `dark`). Slots: `subject`, `player`, `title`, `subtitle`, `badge`, `tab`
 * (many; each with `data-tab`, `data-label`, optionally `data-label-ja` and `data-off`). Events: `kazoku-detailclose` (cancelable), `kazoku-detailstep`, `kazoku-detailtab`, `kazoku-detailchange`.
 * Custom properties it sets on itself, in pixels: `--kazoku-subject-width`, `--kazoku-subject-height` and `--kazoku-subject-size` (the largest square in the subject's space), for sizing the drawing.
 */
export class DetailViewElement extends HTMLElement {
  static observedAttributes = ["open", "tab", "has-prev", "has-next", "lang"];

  #root: ShadowRoot;
  #words: Partial<DetailViewWords> = {};
  #styled = false;
  #built = false;
  #tab: string | undefined;
  #signature = "";
  #stop: (() => void)[] = [];
  #inerted: Element[] = [];
  #returnTo: Element | null = null;
  #mutations: MutationObserver | undefined;
  #resize: ResizeObserver | undefined;
  #scrollFrame = 0;
  #overflow: string | undefined;

  constructor() {
    super();
    this.#root = this.attachShadow({ mode: "open" });
  }

  /** Whether the view is open. */
  get open(): boolean {
    return this.hasAttribute("open");
  }

  set open(value: boolean) {
    this.toggleAttribute("open", Boolean(value));
  }

  /** The tab shown. Setting it shows that tab (event reason `set`). */
  get tab(): string | undefined {
    return this.#tab;
  }

  set tab(id: string | undefined) {
    this.#choose(id, "set");
  }

  /** The current tabs, from the page's panels, in the user's language. */
  get tabs(): TabInfo[] {
    return this.#tabs();
  }

  /** Overrides the built-in labels. */
  set words(words: Partial<DetailViewWords>) {
    this.#words = words;
    this.#render();
  }

  connectedCallback(): void {
    if (!this.#styled) {
      adoptStyles(this.#root, STYLES, this.nonce);
      this.#styled = true;
    }
    this.#build();
    this.#stop.push(watchScheme(this));
    this.#stop.push(followLanguage(this, () => this.#render()));
    const onLanguage = (): void => this.#render();
    this.ownerDocument.addEventListener(LANGUAGE_EVENT, onLanguage);
    this.#stop.push(() => this.ownerDocument.removeEventListener(LANGUAGE_EVENT, onLanguage));
    const onKey = (event: KeyboardEvent): void => this.#onKey(event);
    this.ownerDocument.addEventListener("keydown", onKey);
    this.#stop.push(() => this.ownerDocument.removeEventListener("keydown", onKey));
    this.#mutations = new MutationObserver(() => this.#render());
    this.#mutations.observe(this, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["data-tab", "data-label", "data-label-ja", "data-off", "slot"] });
    this.#resize = new ResizeObserver(() => this.#measure());
    this.#resize.observe(this.#part(".subject"));
    this.#render();
    if (this.open) this.#opened();
  }

  disconnectedCallback(): void {
    for (const stop of this.#stop.splice(0)) stop();
    this.#mutations?.disconnect();
    this.#resize?.disconnect();
    this.#release();
  }

  attributeChangedCallback(name: string, old: string | null, value: string | null): void {
    if (!this.isConnected || old === value) return;
    if (name === "open") {
      if (value !== null) this.#opened();
      else this.#closed();
      this.dispatchEvent(new CustomEvent<DetailChangeDetail>(EVENT_CHANGE, { detail: { open: value !== null }, bubbles: true, composed: true }));
    } else if (name === "tab") this.#choose(value ?? undefined, "set");
    else this.#render();
  }

  #part<T extends HTMLElement = HTMLElement>(selector: string): T {
    return this.#root.querySelector<T>(selector) as T;
  }

  #language(): Language {
    return languageOf(this.getAttribute("lang") ?? this.closest("[lang]")?.getAttribute("lang") ?? this.ownerDocument.documentElement.lang);
  }

  #panels(): HTMLElement[] {
    return [...this.children].filter((child): child is HTMLElement => child instanceof HTMLElement && child.getAttribute("slot") === "tab");
  }

  #tabs(): TabInfo[] {
    return tabsOf(this.#panels().map((panel) => ({ tab: panel.dataset.tab, id: panel.id, label: panel.dataset.label, labelJa: panel.dataset.labelJa, off: panel.hasAttribute("data-off") })), this.#language());
  }

  #build(): void {
    if (this.#built) return;
    this.#built = true;
    const make = (html: string): void => {
      const template = this.ownerDocument.createElement("template");
      template.innerHTML = html;
      this.#root.append(template.content);
    };
    make(`<div class="shell" part="shell" role="dialog" aria-modal="true">
      <div class="bar" part="bar"><div class="steps"><button type="button" class="previous" part="previous"></button><button type="button" class="next" part="next"></button></div><button type="button" class="close" part="close"></button></div>
      <div class="stage" part="stage"><div class="subject" part="subject"><slot name="subject"></slot></div></div>
      <div class="player" part="player"><slot name="player"></slot></div>
      <div class="head" part="head"><slot name="title"></slot><slot name="subtitle"></slot><div class="badge" part="badge"><slot name="badge"></slot></div></div>
      <div class="tabs" part="tabs" role="tablist"></div>
      <div class="panel" part="panel"><slot name="tab"></slot></div>
    </div>`);
    this.#part(".close").addEventListener("click", () => this.#requestClose("button"));
    this.#part(".previous").addEventListener("click", () => this.#step(-1, "button"));
    this.#part(".next").addEventListener("click", () => this.#step(1, "button"));
    this.#part(".shell").addEventListener("scroll", () => this.#scrolled(), { passive: true });
    this.#part(".tabs").addEventListener("keydown", (event) => {
      const ids = this.#tabs().map((tab) => tab.id);
      const to = nextTab(ids, this.#tab, (event as KeyboardEvent).key);
      if (to === undefined) return;
      event.preventDefault();
      this.#choose(to, "key", true);
    });
  }

  #render(): void {
    if (!this.#built) return;
    const language = this.#language();
    const words = wordsFor(language, this.#words);
    for (const [selector, label, icon] of [[".close", words.close, ICON.close], [".previous", words.previous, ICON.previous], [".next", words.next, ICON.next]] as const) {
      const button = this.#part<HTMLButtonElement>(selector);
      const text = selector === ".close" ? `${icon}<span class="t"></span>` : icon;
      if (button.dataset.words !== `${language}|${label}`) {
        button.innerHTML = text;
        const t = button.querySelector(".t");
        if (t !== null) t.textContent = label;
        button.setAttribute("aria-label", label);
        button.title = selector === ".close" ? `${label} (Esc)` : `${label} (${selector === ".previous" ? "←" : "→"})`;
        button.setAttribute("lang", language);
        button.dataset.words = `${language}|${label}`;
      }
    }
    this.#part<HTMLButtonElement>(".previous").disabled = !this.hasAttribute("has-prev");
    this.#part<HTMLButtonElement>(".next").disabled = !this.hasAttribute("has-next");
    this.#part(".steps").hidden = !this.hasAttribute("has-prev") && !this.hasAttribute("has-next");
    const tabs = this.#tabs();
    const shown = chooseTab(tabs.map((tab) => tab.id), this.#tab ?? this.getAttribute("tab"));
    const signature = `${language}|${tabs.map((tab) => `${tab.id}:${tab.label}`).join("|")}|${words.tabs}`;
    const list = this.#part(".tabs");
    if (signature !== this.#signature) {
      this.#signature = signature;
      list.setAttribute("aria-label", words.tabs);
      list.hidden = tabs.length < 2;
      list.replaceChildren(
        ...tabs.map((tab) => {
          const button = this.ownerDocument.createElement("button");
          button.type = "button";
          button.setAttribute("role", "tab");
          button.setAttribute("part", "tab");
          button.dataset.tab = tab.id;
          button.textContent = tab.label;
          button.addEventListener("click", () => this.#choose(tab.id, "user"));
          return button;
        }),
      );
    }
    this.#show(shown);
    const title = this.querySelector('[slot="title"]')?.textContent?.trim() ?? "";
    const shell = this.#part(".shell");
    if (title !== "") shell.setAttribute("aria-label", title);
    else if (this.hasAttribute("label")) shell.setAttribute("aria-label", this.getAttribute("label") ?? "");
  }

  #show(id: string | undefined): void {
    this.#tab = id;
    for (const button of this.#part(".tabs").querySelectorAll<HTMLButtonElement>("[role=tab]")) {
      const on = button.dataset.tab === id;
      button.setAttribute("aria-selected", String(on));
      button.tabIndex = on ? 0 : -1;
    }
    const names = new Map(this.#tabs().map((tab) => [tab.id, tab.label]));
    for (const panel of this.#panels()) {
      const key = panel.dataset.tab || panel.id;
      panel.setAttribute("role", "tabpanel");
      const label = names.get(key);
      if (label !== undefined) panel.setAttribute("aria-label", label);
      panel.hidden = key !== id;
    }
  }

  #choose(id: string | undefined, reason: DetailTabDetail["reason"], focus = false): void {
    const chosen = chooseTab(this.#tabs().map((tab) => tab.id), id);
    const changed = chosen !== this.#tab;
    this.#show(chosen);
    if (focus) this.#part(".tabs").querySelector<HTMLElement>(`[data-tab="${CSS.escape(chosen ?? "")}"]`)?.focus();
    if (changed && chosen !== undefined) this.dispatchEvent(new CustomEvent<DetailTabDetail>(EVENT_TAB, { detail: { tab: chosen, reason }, bubbles: true, composed: true }));
  }

  #requestClose(reason: DetailCloseDetail["reason"]): void {
    const go = this.dispatchEvent(new CustomEvent<DetailCloseDetail>(EVENT_CLOSE, { detail: { reason }, bubbles: true, composed: true, cancelable: true }));
    if (go) this.open = false;
  }

  #step(step: -1 | 1, reason: DetailStepDetail["reason"]): void {
    this.dispatchEvent(new CustomEvent<DetailStepDetail>(EVENT_STEP, { detail: { step, reason }, bubbles: true, composed: true }));
  }

  #onKey(event: KeyboardEvent): void {
    if (!this.open || event.defaultPrevented || event.isComposing || event.keyCode === 229) return;
    if (event.key === "Escape") {
      event.preventDefault();
      this.#requestClose("key");
      return;
    }
    const origin = (event.composedPath?.()[0] ?? event.target) as Element | null;
    if (keepsKey(origin instanceof Element ? origin : null, event)) return;
    const step = stepOf(event.key, { previous: this.hasAttribute("has-prev"), next: this.hasAttribute("has-next") });
    if (step === undefined) return;
    event.preventDefault();
    this.#step(step, "key");
  }

  /** Makes the page behind the full-screen view unreachable by keyboard, pointer or screen reader. */
  #opened(): void {
    this.#returnTo = this.ownerDocument.activeElement;
    this.#inerted = [];
    const chain: Element[] = [this];
    for (let parent = this.parentElement; parent !== null && parent !== this.ownerDocument.documentElement; parent = parent.parentElement) chain.push(parent);
    for (const node of chain) {
      for (const sibling of node.parentElement?.children ?? []) {
        if (sibling !== node && !sibling.hasAttribute("inert") && !["SCRIPT", "STYLE"].includes(sibling.tagName)) {
          sibling.setAttribute("inert", "");
          this.#inerted.push(sibling);
        }
      }
    }
    const root = this.ownerDocument.documentElement;
    this.#overflow = root.style.overflow;
    root.style.overflow = "hidden";
    this.#render();
    this.#part(".shell").scrollTop = 0;
    this.#scrolled();
    this.#measure();
    this.#part(".close").focus({ preventScroll: true });
  }

  #closed(): void {
    this.#release();
    const back = this.#returnTo;
    this.#returnTo = null;
    if (back instanceof HTMLElement && back.isConnected) back.focus({ preventScroll: true });
  }

  #release(): void {
    for (const node of this.#inerted.splice(0)) node.removeAttribute("inert");
    if (this.#overflow !== undefined) {
      this.ownerDocument.documentElement.style.overflow = this.#overflow;
      this.#overflow = undefined;
    }
  }

  #phone(): boolean {
    return this.ownerDocument.defaultView?.matchMedia(`(max-width: ${PHONE_MAX_WIDTH_PX}px)`).matches === true;
  }

  /** On a phone, the subject shrinks into the sticky header as the page scrolls up. */
  #scrolled(): void {
    if (this.#scrollFrame !== 0) return;
    const view = this.ownerDocument.defaultView;
    const run = (): void => {
      this.#scrollFrame = 0;
      if (!this.#phone()) return void this.style.removeProperty("--_visible");
      const stage = this.#part(".stage");
      const px = subjectSize(stage.offsetHeight, COLLAPSED_PX, this.#part(".shell").scrollTop);
      this.style.setProperty("--_visible", `${px}px`);
    };
    if (view === null) {
      run();
      return;
    }
    this.#scrollFrame = view.requestAnimationFrame(run);
  }

  #measure(): void {
    const box = this.#part(".subject").getBoundingClientRect();
    const padding = this.#phone() ? 8 : 0;
    this.style.setProperty(SUBJECT_PROPERTIES.width, `${Math.floor(box.width)}px`);
    this.style.setProperty(SUBJECT_PROPERTIES.height, `${Math.floor(box.height)}px`);
    this.style.setProperty(SUBJECT_PROPERTIES.size, `${squareIn(box.width, box.height, padding)}px`);
  }
}
