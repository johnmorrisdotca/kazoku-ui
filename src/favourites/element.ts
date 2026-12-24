import { adoptStyles } from "../shared/adopt.ts";
import { followLanguage, languageFor, type Language } from "../shared/language.ts";
import { watchScheme } from "../shared/scheme.ts";
import { type Favourite, groupByKind, safeLink, titleIn } from "./model.ts";
import { BUTTON_TAG, DEFAULT_STORE_KEY, EVENT, favouritesFor, TAG, WORDS } from "./index.ts";
import { STYLES } from "./styles.ts";

export { BUTTON_TAG, EVENT, TAG };

export interface FavouriteChangeDetail {
  id: string;
  /** Whether it is a favourite now. */
  saved: boolean;
  reason: "add" | "remove" | "note" | "clear" | "import" | "sync" | "storage";
}

const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.5-9.2C1.2 8.6 3 5 6.5 5c2 0 3.7 1.1 5.5 3.2C13.8 6.1 15.5 5 17.5 5 21 5 22.8 8.6 21.5 11.8 19.5 16.4 12 21 12 21z"/></svg>';

/** The heart button for one thing: pressed when it is a favourite. Set `favourite-id`, `title` and, for the link back, `href` (the page's own address when left out). */
export class FavouriteButtonElement extends HTMLElement {
  static observedAttributes = ["favourite-id", "kind", "title", "title-ja", "href", "store-key", "lang"];

  #root = this.attachShadow({ mode: "open" });
  #button!: HTMLButtonElement;
  #stop: (() => void)[] = [];

  connectedCallback(): void {
    if (this.#button === undefined) {
      this.#root.innerHTML = `<button class="heart" part="button" type="button" aria-pressed="false">${HEART}</button>`;
      adoptStyles(this.#root, STYLES, this.nonce);
      this.#button = this.#root.querySelector("button") as HTMLButtonElement;
      this.#button.addEventListener("click", () => this.toggle());
    }
    this.#stop.push(followLanguage(this, () => this.#render()), watchScheme(this), this.#store().subscribe(() => this.#render()));
    this.#render();
  }

  disconnectedCallback(): void {
    for (const stop of this.#stop.splice(0)) stop();
  }

  attributeChangedCallback(): void {
    if (this.isConnected && this.#button !== undefined) {
      for (const stop of this.#stop.splice(0)) stop();
      this.#stop.push(followLanguage(this, () => this.#render()), watchScheme(this), this.#store().subscribe(() => this.#render()));
      this.#render();
    }
  }

  /** Whether it is a favourite now. */
  get saved(): boolean {
    return this.#id !== "" && this.#store().has(this.#id);
  }

  /** Save it, or take it out. Returns whether it is a favourite now. */
  toggle(): boolean {
    if (this.#id === "") return false;
    const saved = this.#store().toggle({ id: this.#id, kind: this.getAttribute("kind") ?? undefined, title: this.#title("en"), titleJa: this.getAttribute("title-ja") ?? undefined, href: this.getAttribute("href") ?? this.ownerDocument.location?.href ?? "" });
    this.dispatchEvent(new CustomEvent<FavouriteChangeDetail>(EVENT, { bubbles: true, composed: true, detail: { id: this.#id, saved, reason: saved ? "add" : "remove" } }));
    return saved;
  }

  get #id(): string {
    return this.getAttribute("favourite-id")?.trim() ?? "";
  }

  #store() {
    return favouritesFor(this.getAttribute("store-key") ?? DEFAULT_STORE_KEY);
  }

  #title(language: Language): string {
    return (language === "ja" ? this.getAttribute("title-ja") : null) || this.getAttribute("title") || this.#id;
  }

  #render(): void {
    if (this.#button === undefined) return;
    const words = WORDS[languageFor(this)];
    const title = this.#title(languageFor(this));
    this.#button.setAttribute("aria-pressed", String(this.saved));
    this.#button.setAttribute("aria-label", this.saved ? words.unsave(title) : words.save(title));
  }
}

/** The "My favourites" panel: what the store holds, grouped by kind, with a search, a note and a remove for each, and Export, Import and Remove all. */
export class FavouritesElement extends HTMLElement {
  static observedAttributes = ["store-key", "lang"];

  #root = this.attachShadow({ mode: "open" });
  #query = "";
  #kindLabels: Record<string, { en: string; ja?: string; fr?: string }> = {};
  #stop: (() => void)[] = [];
  #mounted = false;
  #searchBox!: HTMLInputElement;
  #body!: HTMLElement;
  #status!: HTMLElement;

  connectedCallback(): void {
    if (!this.#mounted) this.#mount();
    this.#follow();
  }

  disconnectedCallback(): void {
    for (const stop of this.#stop.splice(0)) stop();
  }

  attributeChangedCallback(): void {
    if (this.isConnected && this.#mounted) this.#follow();
  }

  /** What to call each kind in a heading: `{ body: { en: "Planets and moons", ja: "惑星と衛星" } }`. A kind with no entry is shown as it is written. */
  get kindLabels(): Record<string, { en: string; ja?: string; fr?: string }> {
    return this.#kindLabels;
  }

  set kindLabels(value: Record<string, { en: string; ja?: string; fr?: string }>) {
    this.#kindLabels = value;
    if (this.#mounted) this.#render();
  }

  #follow(): void {
    for (const stop of this.#stop.splice(0)) stop();
    this.#stop.push(followLanguage(this, () => this.#render()), watchScheme(this), this.#store().subscribe((change) => change.reason !== "note" && this.#render()));
    this.#render();
  }

  #store() {
    return favouritesFor(this.getAttribute("store-key") ?? DEFAULT_STORE_KEY);
  }

  #say(text: string): void {
    this.#status.textContent = "";
    this.#status.textContent = text;
  }

  #mount(): void {
    this.#mounted = true;
    this.#root.innerHTML = `
      <section part="panel" aria-labelledby="t">
        <header><h2 id="t"></h2><span class="count" data-count></span></header>
        <input class="search" type="search" part="search" data-search />
        <div data-body></div>
        <div class="tools">
          <button type="button" part="export" data-export></button>
          <button type="button" part="import" data-import></button>
          <button type="button" part="clear" data-clear></button>
          <input type="file" accept="application/json,.json" hidden data-file />
        </div>
      </section>
      <div class="status" role="status"></div>`;
    adoptStyles(this.#root, STYLES, this.nonce);
    const q = <T extends HTMLElement>(selector: string): T => this.#root.querySelector(selector) as T;
    this.#searchBox = q("[data-search]");
    this.#body = q("[data-body]");
    this.#status = q(".status");
    this.#searchBox.addEventListener("input", () => {
      this.#query = this.#searchBox.value;
      this.#render();
    });
    q("[data-export]").addEventListener("click", () => this.#download());
    const file = q<HTMLInputElement>("[data-file]");
    q("[data-import]").addEventListener("click", () => file.click());
    file.addEventListener("change", async () => {
      const text = await file.files?.[0]?.text();
      file.value = "";
      const words = WORDS[languageFor(this)];
      const n = text === undefined ? 0 : this.#store().importJson(text);
      this.#say(n === 0 ? words.importBad : words.imported(n));
    });
    q("[data-clear]").addEventListener("click", () => this.#store().clear());
    this.#body.addEventListener("click", (event) => {
      const remove = (event.target as Element).closest<HTMLElement>("[data-remove]");
      if (remove === null) return;
      const id = remove.dataset.remove ?? "";
      const one = this.#store().get(id);
      this.#store().remove(id);
      if (one !== undefined) this.#say(WORDS[languageFor(this)].removed(titleIn(one, languageFor(this))));
      this.dispatchEvent(new CustomEvent<FavouriteChangeDetail>(EVENT, { bubbles: true, composed: true, detail: { id, saved: false, reason: "remove" } }));
    });
    this.#body.addEventListener("change", (event) => {
      const input = (event.target as Element).closest<HTMLInputElement>("[data-note]");
      if (input === null) return;
      this.#store().setNote(input.dataset.note ?? "", input.value);
      this.dispatchEvent(new CustomEvent<FavouriteChangeDetail>(EVENT, { bubbles: true, composed: true, detail: { id: input.dataset.note ?? "", saved: true, reason: "note" } }));
    });
  }

  #download(): void {
    const blob = new Blob([this.#store().exportJson()], { type: "application/json" });
    const link = this.ownerDocument.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "kazoku-favourites.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  #kindName(kind: string, language: Language): string {
    const label = this.#kindLabels[kind];
    return (language === "ja" ? label?.ja : language === "fr" ? label?.fr : undefined) ?? label?.en ?? kind;
  }

  #render(): void {
    if (!this.#mounted) return;
    const language = languageFor(this);
    const words = WORDS[language];
    const q = (selector: string): HTMLElement => this.#root.querySelector(selector) as HTMLElement;
    q("#t").textContent = words.title;
    this.#searchBox.setAttribute("aria-label", words.search);
    this.#searchBox.placeholder = words.search;
    q("[data-export]").textContent = words.exportAll;
    q("[data-import]").textContent = words.importFile;
    q("[data-clear]").textContent = words.clearAll;
    const all = this.#store().list();
    q("[data-count]").textContent = words.count(all.length);
    q("[data-clear]").hidden = all.length === 0;
    q("[data-export]").hidden = all.length === 0;
    const shown = this.#store().filter(this.#query);
    const nodes: Node[] = [];
    if (shown.length === 0) {
      const empty = this.ownerDocument.createElement("p");
      empty.className = "empty";
      empty.textContent = all.length === 0 ? words.empty : words.noMatch;
      nodes.push(empty);
    }
    const date = new Intl.DateTimeFormat(language === "ja" ? "ja-JP" : language === "fr" ? "fr-CA" : "en-CA", { dateStyle: "medium" });
    for (const group of groupByKind(shown)) {
      const heading = this.ownerDocument.createElement("h3");
      heading.textContent = this.#kindName(group.kind, language);
      const list = this.ownerDocument.createElement("ul");
      for (const one of group.items) list.append(this.#row(one, language, date));
      nodes.push(heading, list);
    }
    this.#body.replaceChildren(...nodes);
  }

  #row(one: Favourite, language: Language, date: Intl.DateTimeFormat): HTMLElement {
    const words = WORDS[language];
    const title = titleIn(one, language);
    const item = this.ownerDocument.createElement("li");
    const href = safeLink(one.href);
    const open = this.ownerDocument.createElement(href === "" ? "span" : "a");
    open.className = "open";
    open.textContent = title;
    if (open instanceof HTMLAnchorElement) open.href = href;
    const added = this.ownerDocument.createElement("time");
    added.dateTime = one.added;
    added.textContent = `${words.added}${language === "fr" ? "\u00a0" : ""}: ${date.format(new Date(one.added))}`;
    const note = this.ownerDocument.createElement("input");
    note.className = "note";
    note.type = "text";
    note.value = one.note;
    note.placeholder = words.note;
    note.setAttribute("aria-label", words.noteFor(title));
    note.dataset.note = one.id;
    const remove = this.ownerDocument.createElement("button");
    remove.type = "button";
    remove.className = "remove";
    remove.textContent = "×";
    remove.setAttribute("aria-label", words.remove(title));
    remove.dataset.remove = one.id;
    item.append(open, added, remove, note);
    return item;
  }
}
