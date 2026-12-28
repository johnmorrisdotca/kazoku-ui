// <kazoku-menu>: one button that opens a panel. The page puts its own controls in the light DOM (a language picker, a theme switch, links), and this element shows them in the panel. It does not manage their state.
import { adoptStyles } from "../shared/adopt.ts";
import { followLanguage } from "../shared/language.ts";
import { watchScheme } from "../shared/scheme.ts";
import { EVENT, TAG } from "./index.ts";
import { STYLES } from "./styles.ts";
import { languageOf, parseWhich, type MenuWhich, wordsFor } from "./words.ts";

export { EVENT, TAG };

/** The `detail` of the `kazoku-menutoggle` event. */
export interface MenuToggleDetail {
  /** Whether the panel is open after the change. */
  open: boolean;
  /** `settings`, `resources` or `menu`. */
  which: MenuWhich;
}

const GEAR = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.4 13.5a7.7 7.7 0 0 0 .1-1.5 7.7 7.7 0 0 0-.1-1.5l2-1.6-2-3.4-2.4 1a7.6 7.6 0 0 0-2.6-1.5L14 2h-4l-.4 2.5a7.6 7.6 0 0 0-2.6 1.5l-2.4-1-2 3.4 2 1.6a7.7 7.7 0 0 0-.1 1.5 7.7 7.7 0 0 0 .1 1.5l-2 1.6 2 3.4 2.4-1a7.6 7.6 0 0 0 2.6 1.5L10 22h4l.4-2.5a7.6 7.6 0 0 0 2.6-1.5l2.4 1 2-3.4-2-1.6zM12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7z"/></svg>`;
const LIST = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z"/></svg>`;
const CHEVRON = `<svg class="chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 6l4.5 4.5L12.5 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/**
 * Parts: `opener` (the button) and `panel`. An `aria-current` on the element (meaning the current page is one of its links) is copied to the button.
 * Attributes: `which` (the button's label: `settings`, the default, `resources`, or `menu`; `menu` is the page's single Menu, shown with a chevron), `lang` (`en` or `ja`; else the page's), `open` (the panel starts open).
 * The page's controls are the element's children. They are shown in the panel and manage their own address and storage. Escape or a press outside closes the panel and returns focus to the button; moving the focus out of it with Tab closes it too. The panel is moved sideways to stay inside the window. Up, Down, Home and End move between its links and buttons.
 */
export class MenuElement extends HTMLElement {
  static observedAttributes = ["which", "lang", "open", "aria-current"];

  #root: ShadowRoot;
  #open = false;
  #ready = false;
  #stop: (() => void)[] = [];

  constructor() {
    super();
    this.#root = this.attachShadow({ mode: "open" });
  }

  /** Whether the panel is open. Setting it opens or closes the panel. */
  get open(): boolean {
    return this.#open;
  }

  set open(next: boolean) {
    this.#setOpen(next, false);
  }

  connectedCallback(): void {
    if (!this.#ready) {
      adoptStyles(this.#root, STYLES);
      this.#root.innerHTML = `<button type="button" class="opener" part="opener" aria-haspopup="dialog" aria-expanded="false" aria-controls="panel">${GEAR}<span data-label></span></button><div id="panel" class="panel float" part="panel" role="dialog" tabindex="-1" hidden><slot></slot></div>`;
      this.#root.querySelector(".opener")?.addEventListener("click", () => this.#setOpen(!this.#open, true));
      this.#ready = true;
    }
    this.#stop.push(watchScheme(this));
    this.#stop.push(followLanguage(this, () => this.#paint()));
    const onKey = (event: KeyboardEvent): void => {
      if (this.#open) this.#move(event);
      if (!this.#open || event.key !== "Escape" || event.isComposing || event.keyCode === 229) return;
      event.preventDefault();
      this.#setOpen(false, true);
    };
    const onPointer = (event: Event): void => {
      if (!this.#open) return;
      const path = event.composedPath();
      if (!path.includes(this)) this.#setOpen(false, true);
    };
    const onFocusOut = (event: FocusEvent): void => {
      const next = event.relatedTarget;
      if (!this.#open || !(next instanceof Node)) return;
      if (this.contains(next) || this.#root.contains(next)) return;
      this.#setOpen(false, false);
    };
    const onResize = (): void => {
      if (this.#open) this.#place();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    this.addEventListener("focusout", onFocusOut);
    window.addEventListener("resize", onResize);
    this.#stop.push(() => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      this.removeEventListener("focusout", onFocusOut);
      window.removeEventListener("resize", onResize);
    });
    this.#paint();
    if (this.hasAttribute("open")) this.#setOpen(true, false);
  }

  disconnectedCallback(): void {
    for (const stop of this.#stop) stop();
    this.#stop = [];
  }

  attributeChangedCallback(name: string): void {
    if (!this.#ready) return;
    if (name === "open") this.#setOpen(this.hasAttribute("open"), false);
    else this.#paint();
  }

  #paint(): void {
    const which = parseWhich(this.getAttribute("which"));
    const words = wordsFor(languageOf(this.getAttribute("lang") ?? this.ownerDocument.documentElement.lang));
    const label = words[which];
    const opener = this.#root.querySelector(".opener");
    const current = this.getAttribute("aria-current");
    if (current === null || current === "false") opener?.removeAttribute("aria-current");
    else opener?.setAttribute("aria-current", current);
    if (opener) opener.innerHTML = which === "menu" ? `<span data-label></span>${CHEVRON}` : `${which === "resources" ? LIST : GEAR}<span data-label></span>`;
    const text = this.#root.querySelector("[data-label]");
    if (text) text.textContent = label;
    const panel = this.#root.querySelector("#panel");
    panel?.setAttribute("aria-label", label);
  }

  #setOpen(next: boolean, focus: boolean): void {
    if (next === this.#open && this.#ready) return;
    this.#open = next;
    const opener = this.#root.querySelector(".opener");
    const panel = this.#root.querySelector<HTMLElement>("#panel");
    opener?.setAttribute("aria-expanded", next ? "true" : "false");
    panel?.toggleAttribute("hidden", !next);
    this.toggleAttribute("open", next);
    if (next) this.#place();
    if (focus && !next) (opener as HTMLElement | null)?.focus();
    if (focus && next) panel?.focus();
    this.dispatchEvent(new CustomEvent<MenuToggleDetail>(EVENT, { detail: { open: next, which: parseWhich(this.getAttribute("which")) }, bubbles: true, composed: true }));
  }

  /** Up, Down, Home and End move between the links and buttons the page put in the panel. */
  #move(event: KeyboardEvent): void {
    const at = event.target;
    if (event.defaultPrevented || !(at instanceof Element) || !this.contains(at) || at.matches("input, select, textarea, [role=radio]")) return;
    const rows = [...this.querySelectorAll<HTMLElement>("a[href], button:not(:disabled)")].filter((row) => row.offsetParent !== null);
    const now = rows.indexOf(at as HTMLElement);
    const next = { ArrowDown: now + 1, ArrowUp: now < 0 ? rows.length - 1 : now - 1, Home: 0, End: rows.length - 1 }[event.key];
    if (next === undefined || rows.length === 0) return;
    event.preventDefault();
    rows.at(next % rows.length)?.focus();
  }

  /** Moves the open panel sideways to keep it 8 px inside the window. */
  #place(): void {
    const panel = this.#root.querySelector<HTMLElement>("#panel");
    if (!panel || panel.hidden) return;
    panel.style.translate = "";
    const box = panel.getBoundingClientRect();
    const width = document.documentElement.clientWidth;
    let shift = 0;
    if (box.right > width - 8) shift = width - 8 - box.right;
    if (box.left + shift < 8) shift = 8 - box.left;
    if (shift !== 0) panel.style.translate = `${Math.round(shift)}px 0`;
  }
}
