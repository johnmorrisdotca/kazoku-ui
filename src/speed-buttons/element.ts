// <kazoku-speed-buttons>: one button for each speed (0.5×, 1×, 2× by default), with no menu. It is the family's only speed control: the view controls use it for Auto-turn,
// and a solar system, replay bar or race sets its own steps. The choice is the `value` (an attribute, a property and optionally the address), and
// every change fires a `kazoku-speedchange` event. The page applies the number itself.
import { applyParams, createAddressWriter, readParam } from "../address-state/address.ts";
import { adoptStyles } from "../shared/adopt.ts";
import { followLanguage } from "../shared/language.ts";
import { watchScheme } from "../shared/scheme.ts";
import { EVENT, TAG } from "./index.ts";
import { DEFAULT_STEPS, DEFAULT_UNIT, nearestStep, parseSpeed, parseSteps, SPEED_ADDRESS_KEY, speedText, startStep, stepFrom } from "./steps.ts";
import { STYLES } from "./styles.ts";
import { languageOf, type Language, type SpeedWords, wordsFor } from "./words.ts";

export { EVENT, TAG };

/** The `detail` of the `kazoku-speedchange` event. */
export interface SpeedChangeDetail {
  /** The current speed: one of `steps`. */
  value: number;
  steps: readonly number[];
  /** `init` (once, at startup), `user` (a button or `step()`) or `set` (the `value` property or attribute). */
  reason: "init" | "user" | "set";
}

/**
 * Attributes: `steps` (the speeds, `0.5 1 2` by default; any numbers, such as `1 10 100` or `0 1 3600 86400 -3600`), `value` (the selected speed; sets the start and follows the user's choice),
 * `unit` (the word after each number, `×` by default), `label` (the group's name, shown before the buttons and read by a screen reader; "Speed" or 速さ by default), `no-label`
 * (hides the name visually), `address` (keep the choice in the address under `address-key`, `speed` by default; the starting value is left out of the address), `lang` (`en` or `ja`), `theme` (`light` or `dark`).
 */
/** A step's text: what its button shows, and what a screen reader says if different. */
export type StepFormat = (value: number, language: Language) => { text: string; label?: string };

export class SpeedButtonsElement extends HTMLElement {
  static observedAttributes = ["steps", "value", "unit", "label", "lang"];

  #root: ShadowRoot;
  #steps: number[] = [...DEFAULT_STEPS];
  #value = 1;
  #start = 1;
  #ready = false;
  #styled = false;
  #words: Partial<SpeedWords> = {};
  #format: StepFormat | null = null;
  #writer = createAddressWriter({ delay: 0 });
  #stop: (() => void) | undefined;
  #reflecting = false;

  constructor() {
    super();
    this.#root = this.attachShadow({ mode: "open" });
  }

  /** The current speed. Setting a speed that is not a step selects the nearest step. */
  get value(): number {
    return this.#value;
  }

  set value(next: number | string) {
    const value = typeof next === "number" ? next : Number(next);
    if (Number.isFinite(value)) this.#choose(nearestStep(value, this.#steps) ?? this.#value, "set");
  }

  /** The speeds on the buttons. Setting a list (or text such as `1 10 100`) redraws them and selects the step nearest the current speed. */
  get steps(): readonly number[] {
    return this.#steps;
  }

  set steps(list: readonly number[] | string) {
    this.#aim(typeof list === "string" ? parseSteps(list) : parseSteps(list.join(" ")));
  }

  /** Overrides the built-in labels, for example `{ group: "Time" }`. */
  set words(words: Partial<SpeedWords>) {
    this.#words = words;
    this.#render();
  }

  /**
   * Custom text for each step in place of the number and unit, in the user's language: `text` is shown on the button and `label`, if set, is what a screen reader
   * reads. The view controls use it to show the time for one turn ("30 s") instead of `1×`. `null` restores the numbers.
   */
  get format(): StepFormat | null {
    return this.#format;
  }

  set format(format: StepFormat | null) {
    this.#format = format;
    this.#render();
  }

  /** Moves to the next speed (`direction` 1) or the previous one (-1), wrapping around, for a single cycling button. */
  step(direction: 1 | -1 = 1): void {
    this.#choose(stepFrom(this.#value, this.#steps, direction), "user");
  }

  connectedCallback(): void {
    if (!this.#styled) {
      // Inside another part's shadow root (the view controls) it has no nonce of its own; the containing part has the page's.
      const outer = this.getRootNode();
      adoptStyles(this.#root, STYLES, this.nonce || (outer instanceof ShadowRoot ? (outer.host as HTMLElement).nonce : "") || "");
      this.#styled = true;
    }
    const stopScheme = watchScheme(this);
    const stopLanguage = followLanguage(this, () => this.#render());
    this.#stop = (): void => {
      stopScheme();
      stopLanguage();
    };
    // Without the attribute, steps given to the property before now are kept.
    if (this.hasAttribute("steps")) this.#steps = parseSteps(this.getAttribute("steps"));
    this.#start = parseSpeed(this.getAttribute("value"), this.#steps) ?? startStep(this.#steps);
    const kept = this.hasAttribute("address") ? parseSpeed(readParam(this.#key(), globalThis.location?.search ?? ""), this.#steps) : undefined;
    this.#value = kept ?? this.#start;
    this.#render();
    this.#ready = true;
    // Fired after the page has had a chance to add listeners; `value` can be read at any time.
    queueMicrotask(() => {
      if (this.isConnected) this.#dispatch("init");
    });
  }

  disconnectedCallback(): void {
    this.#stop?.();
    this.#stop = undefined;
    this.#writer.cancel();
    this.#ready = false;
  }

  attributeChangedCallback(name: string, _old: string | null, value: string | null): void {
    if (!this.#ready || this.#reflecting) return;
    if (name === "steps") this.#aim(parseSteps(value));
    else if (name === "value") {
      const next = parseSpeed(value, this.#steps);
      if (next !== undefined) this.#choose(next, "set");
    } else this.#render();
  }

  #key(): string {
    return this.getAttribute("address-key") || SPEED_ADDRESS_KEY;
  }

  #aim(steps: number[]): void {
    this.#steps = steps;
    this.#start = nearestStep(this.#start, steps) ?? startStep(steps);
    const kept = nearestStep(this.#value, steps) ?? this.#start;
    const moved = kept !== this.#value;
    this.#value = kept;
    this.#render();
    if (moved && this.#ready) {
      this.#reflect();
      this.#dispatch("set");
    }
  }

  #choose(next: number, reason: "user" | "set"): void {
    if (next === this.#value) return;
    this.#value = next;
    this.#render();
    this.#reflect();
    if (this.hasAttribute("address")) {
      const key = this.#key();
      this.#writer.write((search) => applyParams(search, { [key]: next }, { [key]: String(this.#start) }));
    }
    this.#dispatch(reason);
  }

  /** Keeps the `value` attribute in step with the choice, so the page and frameworks that watch attributes see it. */
  #reflect(): void {
    if (this.getAttribute("value") === String(this.#value)) return;
    this.#reflecting = true;
    this.setAttribute("value", String(this.#value));
    this.#reflecting = false;
  }

  #render(): void {
    const language: Language = languageOf(this.getAttribute("lang") ?? this.closest("[lang]")?.getAttribute("lang") ?? this.ownerDocument.documentElement.lang);
    const group = this.getAttribute("label") || wordsFor(language, this.#words).group;
    const unit = this.getAttribute("unit") ?? DEFAULT_UNIT;
    const doc = this.ownerDocument;
    let box = this.#root.querySelector<HTMLElement>(".group");
    if (box === null) {
      const label = doc.createElement("span");
      label.className = "lbl";
      label.setAttribute("part", "label");
      label.setAttribute("aria-hidden", "true");
      box = doc.createElement("div");
      box.className = "group seg";
      box.setAttribute("part", "group");
      box.setAttribute("role", "group");
      this.#root.append(label, box);
      box.addEventListener("click", (event) => {
        const button = (event.target as Element).closest<HTMLButtonElement>("button[data-v]");
        if (button !== null) this.#choose(Number(button.dataset["v"]), "user");
      });
    }
    const label = this.#root.querySelector<HTMLElement>(".lbl");
    if (label !== null && label.textContent !== group) label.textContent = group;
    box.setAttribute("aria-label", group);
    const stale = [...box.querySelectorAll<HTMLButtonElement>("button")];
    const same = stale.length === this.#steps.length && stale.every((button, i) => button.dataset["v"] === String(this.#steps[i]));
    if (!same) {
      box.replaceChildren(
        ...this.#steps.map((step) => {
          const button = doc.createElement("button");
          button.type = "button";
          button.dataset["v"] = String(step);
          button.setAttribute("part", "button");
          return button;
        }),
      );
    }
    for (const button of box.querySelectorAll<HTMLButtonElement>("button")) {
      const step = Number(button.dataset["v"]);
      const own = this.#format?.(step, language);
      const text = own?.text ?? speedText(step, unit);
      if (button.textContent !== text) button.textContent = text;
      if (own?.label) button.setAttribute("aria-label", own.label);
      else button.removeAttribute("aria-label");
      button.setAttribute("aria-pressed", String(step === this.#value));
    }
  }

  #dispatch(reason: SpeedChangeDetail["reason"]): void {
    this.dispatchEvent(new CustomEvent<SpeedChangeDetail>(EVENT, { detail: { value: this.#value, steps: this.#steps, reason }, bubbles: true, composed: true }));
  }
}
