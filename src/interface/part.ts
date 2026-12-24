// The base of every interface element: a shadow root with the styles adopted (a strict Content-Security-Policy allows it), words that follow the page's language,
// a `words` property to override any of them, and a helper for `kazoku-*` events. A part builds its tree once in `build` and updates it in `paint`, so a repaint never loses the user's focus.
import { adoptStyles } from "../shared/adopt.ts";
import { followLanguage, languageFor, type Language } from "../shared/language.ts";
import { wordsFor, type InterfaceWords } from "./words.ts";

export abstract class InterfacePart extends HTMLElement {
  protected readonly root: ShadowRoot;
  protected ready = false;
  protected words: InterfaceWords = wordsFor("en");
  protected language: Language = "en";
  #own: Partial<InterfaceWords> = {};
  #stops: (() => void)[] = [];
  #styled = false;

  constructor() {
    super();
    this.root = this.attachShadow({ mode: "open" });
  }

  /** The CSS of the part. */
  protected abstract styles(): string;
  /** Builds the tree, once, when the part first connects. */
  protected abstract build(): void;
  /** Updates the tree to match the attributes, properties, language and words. Called again after every change. */
  protected abstract paint(): void;
  /** Called after the first paint, to add listeners the part needs while connected. Return a function that removes them. */
  protected listen(): (() => void)[] {
    return [];
  }

  /** Overrides for the built-in words, for example `{ close: "Dismiss" }`. */
  set labels(own: Partial<InterfaceWords>) {
    this.#own = own;
    if (this.ready) this.refresh();
  }

  connectedCallback(): void {
    if (!this.#styled) {
      const outer = this.getRootNode();
      adoptStyles(this.root, this.styles(), this.nonce || (outer instanceof ShadowRoot ? (outer.host as HTMLElement).nonce : "") || "");
      this.build();
      this.#styled = true;
    }
    this.#stops.push(followLanguage(this, () => this.refresh()), ...this.listen());
    this.ready = true;
    this.refresh();
  }

  disconnectedCallback(): void {
    for (const stop of this.#stops.splice(0)) stop();
    this.ready = false;
  }

  attributeChangedCallback(): void {
    if (this.ready) this.refresh();
  }

  /** Reloads the language and words, then repaints. */
  protected refresh(): void {
    this.language = languageFor(this);
    this.words = wordsFor(this.language, this.#own);
    this.paint();
  }

  /** Dispatches a bubbling, composed `CustomEvent` with the given name. */
  protected emit<T>(name: string, detail: T): boolean {
    return this.dispatchEvent(new CustomEvent<T>(name, { detail, bubbles: true, composed: true }));
  }
}
