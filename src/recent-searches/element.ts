import { adoptStyles } from "../shared/adopt.ts";
import { followLanguage, languageFor } from "../shared/language.ts";
import { watchScheme } from "../shared/scheme.ts";
import { localStore, remember } from "../shared/store.ts";
import { filterSearches, parseHistory, parseMax, rememberSearch, removeSearch } from "./history.ts";
import { CHANGE_EVENT, PICK_EVENT, TAG, WORDS, type RecentChangeDetail, type RecentPickDetail } from "./index.ts";
import { STYLES } from "./styles.ts";

export { CHANGE_EVENT, PICK_EVENT, TAG, type RecentChangeDetail, type RecentPickDetail };

/** Search history for the input whose id is in `for`. Put the element directly below the input. */
export class RecentSearchesElement extends HTMLElement {
  static observedAttributes = ["for", "store-key", "max", "lang"];

  #root = this.attachShadow({ mode: "open" });
  #input: HTMLInputElement | null = null;
  #panel!: HTMLElement;
  #list!: HTMLUListElement;
  #status!: HTMLElement;
  #clearButton!: HTMLButtonElement;
  #items: string[] = [];
  #shown: string[] = [];
  #open = false;
  #active = -1;
  #stopLanguage?: () => void;
  #stopScheme?: () => void;

  connectedCallback(): void {
    if (!this.#panel) this.#mount();
    this.#stopLanguage = followLanguage(this, () => this.#render());
    this.#stopScheme = watchScheme(this);
    this.#bind();
    this.#render();
    this.ownerDocument.addEventListener("pointerdown", this.#onOutside, true);
    this.ownerDocument.defaultView?.addEventListener("storage", this.#onStorage);
  }

  disconnectedCallback(): void {
    this.#unbind();
    this.#close();
    this.#stopLanguage?.();
    this.#stopScheme?.();
    this.ownerDocument.removeEventListener("pointerdown", this.#onOutside, true);
    this.ownerDocument.defaultView?.removeEventListener("storage", this.#onStorage);
  }

  attributeChangedCallback(name: string, oldValue: string | null, value: string | null): void {
    if (oldValue === value) return;
    if (name === "store-key") {
      this.#items = [];
      if (value?.trim()) {
        try {
          this.#items = parseHistory(localStore()?.getItem(value.trim()) ?? null, this.#max);
        } catch {
          // If site storage is blocked, the history is kept in memory.
        }
      }
    } else if (name === "max") {
      this.#items = this.#items.slice(0, this.#max);
    } else if (name === "for" && this.isConnected && this.#panel) {
      this.#bind();
    }
    if (this.#panel) this.#render();
  }

  /** Saves a query. Call it when the page runs the search. */
  remember(text: string): void {
    this.#change(rememberSearch(this.#items, text, this.#max), "remember");
  }

  /** Removes a query from the history. With no argument, removes this element from the page. */
  override remove(text?: string): void {
    if (text === undefined) super.remove();
    else this.#change(removeSearch(this.#items, text), "remove");
  }

  /** Removes all queries, including those hidden by the current filter. */
  clear(): void {
    this.#change([], "clear");
  }

  get #max(): number {
    return parseMax(this.getAttribute("max"));
  }

  get #storeKey(): string {
    return this.getAttribute("store-key")?.trim() ?? "";
  }

  #change(items: string[], reason: RecentChangeDetail["reason"]): void {
    if (this.#items.length === items.length && items.every((item, index) => item === this.#items[index])) return;
    this.#items = items;
    if (this.#storeKey) remember(this.#storeKey, JSON.stringify(items));
    if (this.#panel) this.#render();
    this.dispatchEvent(new CustomEvent<RecentChangeDetail>(CHANGE_EVENT, {
      bubbles: true, composed: true, detail: { items: [...items], reason },
    }));
  }

  #mount(): void {
    this.#root.innerHTML = `
      <section part="panel" aria-labelledby="recent-title" hidden>
        <p id="recent-title"></p>
        <ul></ul>
        <button class="clear" part="clear" type="button"></button>
      </section>
      <div class="status" role="status"></div>
    `;
    adoptStyles(this.#root, STYLES, this.nonce);
    this.#panel = this.#root.querySelector("section")!;
    this.#list = this.#root.querySelector("ul")!;
    this.#status = this.#root.querySelector(".status")!;
    this.#clearButton = this.#root.querySelector("button")!;
    this.#clearButton.addEventListener("click", () => {
      this.#input?.focus();
      this.clear();
    });
    // Keeps the list open on pointer down, until the button's click fires.
    this.#panel.addEventListener("mousedown", (event) => {
      if (event.target instanceof HTMLButtonElement) event.preventDefault();
    });
    this.#panel.addEventListener("focusout", this.#onBlur);
    this.#panel.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !event.isComposing && event.keyCode !== 229) {
        event.preventDefault();
        this.#input?.focus();
        this.#close();
      }
    });
  }

  #bind(): void {
    this.#unbind();
    const id = this.getAttribute("for");
    const root = this.getRootNode() as Document | ShadowRoot;
    const input = id ? root.getElementById(id) : null;
    if (!(input instanceof HTMLInputElement)) {
      this.#close();
      return;
    }
    this.#input = input;
    this.#open = root.activeElement === input;
    input.addEventListener("focus", this.#show);
    input.addEventListener("input", this.#show);
    input.addEventListener("keydown", this.#onKey);
    input.addEventListener("focusout", this.#onBlur);
  }

  #unbind(): void {
    this.#input?.removeEventListener("focus", this.#show);
    this.#input?.removeEventListener("input", this.#show);
    this.#input?.removeEventListener("keydown", this.#onKey);
    this.#input?.removeEventListener("focusout", this.#onBlur);
    this.#input = null;
    this.#active = -1;
  }

  #show = (): void => {
    if ((this.getRootNode() as Document | ShadowRoot).activeElement !== this.#input) return;
    this.#open = true;
    this.#active = -1;
    this.#render();
  };

  #close(): void {
    this.#open = false;
    this.#active = -1;
    this.#render();
  }

  #onBlur = (event: FocusEvent): void => {
    const next = event.relatedTarget;
    if (next === this || next === this.#input || (next instanceof Node && this.#root.contains(next))) return;
    this.#close();
  };

  #onOutside = (event: PointerEvent): void => {
    const path = event.composedPath();
    if (this.#open && this.#input && !path.includes(this) && !path.includes(this.#input)) this.#close();
  };

  #onStorage = (event: StorageEvent): void => {
    if (!this.#storeKey || event.storageArea !== localStore()) return;
    if (event.key !== null && event.key !== this.#storeKey) return;
    this.#items = parseHistory(event.newValue, this.#max);
    this.#active = -1;
    this.#render();
  };

  #onKey = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || event.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const input = this.#input;
    if (!input) return;
    const active = this.#shown[this.#active];
    if (event.key === "Enter" && active === undefined) {
      this.remember(input.value);
      this.#close();
    } else if (event.key === "Escape" && !this.#panel.hidden) {
      event.preventDefault();
      this.#close();
    } else if (event.key === "Enter" && active !== undefined) {
      event.preventDefault();
      this.#pick(active);
    } else if (event.key === "Delete" && active !== undefined) {
      event.preventDefault();
      this.remove(active);
      this.#mark(true);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (this.#panel.hidden) this.#show();
      const count = this.#shown.length;
      if (!count) return;
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      this.#active = this.#active < 0 && step < 0 ? count - 1 : (this.#active + step + count) % count;
      this.#mark(true);
    }
  };

  #pick(text: string): void {
    if (this.#input) {
      this.#input.value = text;
      this.#input.focus();
    }
    this.#close();
    this.remember(text);
    this.dispatchEvent(new CustomEvent<RecentPickDetail>(PICK_EVENT, {
      bubbles: true, composed: true, detail: { text },
    }));
  }

  #render(): void {
    const language = languageFor(this);
    const words = WORDS[language];
    const shown = this.#open ? filterSearches(this.#items, this.#input?.value ?? "") : [];
    const changed = this.#shown.length !== shown.length || shown.some((text, index) => text !== this.#shown[index]);
    this.#panel.lang = language;
    this.#panel.hidden = shown.length === 0;
    this.#panel.querySelector("p")!.textContent = words.recent;
    this.#clearButton.textContent = words.clear;

    if (changed) {
      this.#shown = shown;
      this.#list.replaceChildren(...shown.map((text) => this.#row(text)));
    }
    this.#list.querySelectorAll(".remove").forEach((button, index) => {
      button.setAttribute("aria-label", words.remove(shown[index]!));
    });
    this.#active = Math.min(this.#active, shown.length - 1);
    this.#mark(false);
  }

  #row(text: string): HTMLLIElement {
    const row = this.ownerDocument.createElement("li");
    const pick = this.ownerDocument.createElement("button");
    pick.className = "pick";
    pick.part.add("pick");
    pick.type = "button";
    pick.textContent = text;
    pick.addEventListener("click", () => this.#pick(text));
    const remove = this.ownerDocument.createElement("button");
    remove.className = "remove";
    remove.part.add("remove");
    remove.type = "button";
    remove.textContent = "×";
    remove.addEventListener("click", () => {
      this.#input?.focus();
      this.remove(text);
    });
    row.append(pick, remove);
    return row;
  }

  #mark(scroll: boolean): void {
    this.#list.querySelectorAll("li").forEach((row, index) => {
      row.firstElementChild?.toggleAttribute("data-active", index === this.#active);
    });
    this.#status.textContent = this.#shown[this.#active] ?? "";
    if (scroll) this.#list.children[this.#active]?.scrollIntoView({ block: "nearest" });
  }
}
