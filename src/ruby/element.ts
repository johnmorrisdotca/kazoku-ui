import { ruby, TAG, type RubyPart } from "./index.ts";

export { TAG };

/** Inline Japanese text with furigana. Attributes are `text` and `reading`. */
export class RubyElement extends HTMLElement {
  static observedAttributes = ["text", "reading"];

  #root = this.attachShadow({ mode: "open" });
  #parts: readonly RubyPart[] = [];

  /** Optional split of the text into pieces with readings. */
  get parts(): readonly RubyPart[] {
    return this.#parts;
  }

  set parts(parts: readonly RubyPart[]) {
    this.#parts = parts;
    if (this.isConnected) this.#render();
  }

  connectedCallback(): void {
    this.#render();
  }

  attributeChangedCallback(): void {
    if (this.isConnected) this.#render();
  }

  #render(): void {
    this.#root.innerHTML = ruby(this.getAttribute("text") ?? "", this.getAttribute("reading"), this.#parts);
  }
}
