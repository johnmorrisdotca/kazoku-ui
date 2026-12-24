// <kazoku-replay-bar>: play, pause, back to the start, repeat, and the family's speed buttons, in one row. It does not move anything itself.
// The page listens for `kazoku-replay` and applies it, and for `kazoku-speedchange` from the speed buttons. Reduced motion blocks automatic playback; pressing Play always works.
import { applyParams, createAddressWriter, readParam } from "../address-state/address.ts";
import { adoptStyles } from "../shared/adopt.ts";
import { followLanguage } from "../shared/language.ts";
import { watchScheme } from "../shared/scheme.ts";
import "../speed-buttons/define.ts";
import "../time-scrubber/define.ts";
import type { SpeedButtonsElement } from "../speed-buttons/element.ts";
import { EVENT, TAG } from "./index.ts";
import { addressKeys, DEFAULT_STEPS, flagOn, SPEED_KEY } from "./state.ts";
import { STYLES } from "./styles.ts";
import { languageOf, type Language, type ReplayWords, wordsFor } from "./words.ts";

export { EVENT, TAG };

/** What the `kazoku-replay` event carries in `detail`. */
export interface ReplayDetail {
  /** What was pressed. `play` and `pause` share one button. */
  action: "play" | "pause" | "start" | "repeat";
  playing: boolean;
  repeat: boolean;
  /** `init` (once, at startup), `user` (a button) or `set` (a property or attribute). */
  reason: "init" | "user" | "set";
}

/**
 * Attributes: `playing` (present, or `on`, while playing), `repeat` (the loop), `no-repeat` (no Repeat button, and a repeat is never reported), `back-label` (the text of the back-to-start button), `steps` and `speed` (passed to the speed buttons),
 * `scrub` (a date slider and field under the buttons: `range-from` and `range-to` are the range, `date` and `date-scale` the day and its scale, passed to `<kazoku-time-scrubber>`; the page listens for its `kazoku-timechange`; moving it never plays or pauses),
 * `address` (keep play, repeat and the speed in the address), `address-keys` (`play:p,repeat:r`), `speed-key` (the speed's own key, `replay-speed` by default),
 * `user-play` (kept for older pages; it has no effect, because Play always works with reduced motion), `lang`, `theme`.
 * With reduced motion the view starts still with Play ready: `playing`, `play=on` in the address and the property do not start it. Only a press on Play does.
 */
export class ReplayBarElement extends HTMLElement {
  static observedAttributes = ["playing", "repeat", "no-repeat", "back-label", "steps", "speed", "lang", "label", "user-play", "scrub", "range-from", "range-to", "date", "date-scale"];

  #root: ShadowRoot;
  #playing = false;
  #repeat = false;
  #ready = false;
  #styled = false;
  #words: Partial<ReplayWords> = {};
  #writer = createAddressWriter({ delay: 0 });
  #stop: (() => void) | undefined;
  #motion: MediaQueryList | undefined;
  #reflecting = false;

  constructor() {
    super();
    this.#root = this.attachShadow({ mode: "open" });
  }

  /** Whether it is playing. With reduced motion this stays false until the user presses Play. */
  get playing(): boolean {
    return this.#playing;
  }

  set playing(next: boolean) {
    this.#play(next, "set");
  }

  /** Whether the page should loop at the end. */
  get repeat(): boolean {
    return this.#repeat;
  }

  set repeat(next: boolean) {
    this.#loop(next, "set");
  }

  /** Overrides the built-in labels. */
  set words(words: Partial<ReplayWords>) {
    this.#words = words;
    this.#paint();
  }

  connectedCallback(): void {
    if (!this.#styled) {
      const outer = this.getRootNode();
      adoptStyles(this.#root, STYLES, this.nonce || (outer instanceof ShadowRoot ? (outer.host as HTMLElement).nonce : "") || "");
      this.#styled = true;
    }
    const stopScheme = watchScheme(this);
    const stopLanguage = followLanguage(this, () => this.#paint());
    this.#stop = (): void => {
      stopScheme();
      stopLanguage();
    };
    this.#motion = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
    this.#motion?.addEventListener?.("change", this.#onMotion);
    const keys = addressKeys(this.getAttribute("address-keys"));
    const askedPlay = this.hasAttribute("address") ? flagOn(readParam(keys.play)) : this.hasAttribute("playing") && this.getAttribute("playing") !== "off";
    const askedRepeat = this.hasAttribute("no-repeat") ? false : this.hasAttribute("address") ? flagOn(readParam(keys.repeat)) : this.hasAttribute("repeat") && this.getAttribute("repeat") !== "off";
    this.#playing = askedPlay && !this.#reduced();
    this.#repeat = askedRepeat;
    this.#reflect("playing", this.#playing);
    this.#reflect("repeat", this.#repeat);
    this.#render();
    this.#ready = true;
    queueMicrotask(() => {
      if (this.isConnected) this.#dispatch(this.#playing ? "play" : "pause", "init");
    });
  }

  disconnectedCallback(): void {
    this.#stop?.();
    this.#stop = undefined;
    this.#motion?.removeEventListener?.("change", this.#onMotion);
    this.#writer.cancel();
    this.#ready = false;
  }

  attributeChangedCallback(name: string, _old: string | null, value: string | null): void {
    if (!this.#ready || this.#reflecting) return;
    if (name === "playing") this.#play(value !== "off" && value !== null, "set");
    else if (name === "repeat") this.#loop(value !== "off" && value !== null, "set");
    else if (name === "no-repeat") {
      // If repeat was on, turn it off without an event, so a repeat is never reported once the button is gone.
      if (this.hasAttribute("no-repeat") && this.#repeat) {
        this.#repeat = false;
        this.#reflect("repeat", false);
        this.#write();
      }
      this.#render();
    }
    else if (name === "steps" || name === "speed") this.#speeds();
    else if (name === "scrub") this.#render();
    else if (name === "range-from" || name === "range-to" || name === "date" || name === "date-scale") this.#scrubber();
    else this.#paint();
  }

  #reduced(): boolean {
    return this.#motion?.matches === true;
  }

  #onMotion = (): void => {
    if (this.#reduced() && this.#playing) this.#play(false, "set");
    else this.#paint();
  };

  /** Reduced motion blocks automatic playback; a press on Play always works (`user-play` is kept for older pages and has no effect). */
  #mayPlay(reason: "user" | "set"): boolean {
    return !this.#reduced() || reason === "user";
  }

  #play(next: boolean, reason: "user" | "set"): void {
    const on = next && this.#mayPlay(reason);
    if (on === this.#playing) {
      this.#paint();
      return;
    }
    this.#playing = on;
    this.#reflect("playing", on);
    this.#paint();
    this.#write();
    this.#dispatch(on ? "play" : "pause", reason);
  }

  #loop(next: boolean, reason: "user" | "set"): void {
    if (this.hasAttribute("no-repeat")) return;
    if (next === this.#repeat) return;
    this.#repeat = next;
    this.#reflect("repeat", next);
    this.#paint();
    this.#write();
    this.#dispatch("repeat", reason);
  }

  #reflect(name: "playing" | "repeat", on: boolean): void {
    const have = this.hasAttribute(name) && this.getAttribute(name) !== "off";
    if (have === on) return;
    this.#reflecting = true;
    if (on) this.setAttribute(name, "");
    else this.removeAttribute(name);
    this.#reflecting = false;
  }

  #write(): void {
    if (!this.hasAttribute("address")) return;
    const keys = addressKeys(this.getAttribute("address-keys"));
    this.#writer.write((search) => applyParams(search, { [keys.play]: this.#playing ? "on" : null, [keys.repeat]: this.#repeat ? "on" : null }));
  }

  #speeds(): void {
    const speeds = this.#root.querySelector("kazoku-speed-buttons") as SpeedButtonsElement | null;
    if (!speeds) return;
    speeds.setAttribute("steps", this.getAttribute("steps") || DEFAULT_STEPS);
    const speed = this.getAttribute("speed");
    if (speed) speeds.setAttribute("value", speed);
  }

  /** Passes the bar's range and day to the date slider, if there is one. */
  #scrubber(scrub: Element | null = this.#root.querySelector("kazoku-time-scrubber")): void {
    if (!scrub) return;
    for (const [from, to] of [["range-from", "from"], ["range-to", "to"], ["date", "value"], ["date-scale", "scale"]] as const) {
      const value = this.getAttribute(from);
      if (value === null) scrub.removeAttribute(to);
      else scrub.setAttribute(to, value);
    }
  }

  #render(): void {
    const doc = this.ownerDocument;
    const row = doc.createElement("div");
    row.className = "row";
    row.setAttribute("role", "group");
    for (const act of ["play", "start", "repeat"] as const) {
      if (act === "repeat" && this.hasAttribute("no-repeat")) continue;
      const button = doc.createElement("button");
      button.type = "button";
      button.dataset.act = act;
      button.setAttribute("part", act);
      button.addEventListener("click", () => this.#press(act));
      row.append(button);
    }
    const speeds = doc.createElement("kazoku-speed-buttons") as SpeedButtonsElement;
    speeds.setAttribute("no-label", "");
    speeds.setAttribute("steps", this.getAttribute("steps") || DEFAULT_STEPS);
    if (this.hasAttribute("address")) {
      speeds.setAttribute("address", "");
      speeds.setAttribute("address-key", this.getAttribute("speed-key") || SPEED_KEY);
    }
    const speed = this.getAttribute("speed");
    if (speed) speeds.setAttribute("value", speed);
    row.append(speeds);
    if (this.hasAttribute("scrub")) {
      const scrub = doc.createElement("kazoku-time-scrubber");
      scrub.setAttribute("part", "scrubber");
      if (this.hasAttribute("address")) scrub.setAttribute("address", "");
      this.#scrubber(scrub);
      row.append(scrub);
    }
    this.#root.replaceChildren(row);
    this.#paint();
  }

  #press(act: "play" | "start" | "repeat"): void {
    if (act === "play") this.#play(!this.#playing, "user");
    else if (act === "repeat") this.#loop(!this.#repeat, "user");
    else {
      if (this.#playing) {
        this.#playing = false;
        this.#reflect("playing", false);
        this.#write();
      }
      this.#paint();
      this.#dispatch("start", "user");
    }
  }

  #paint(): void {
    const language: Language = languageOf(this.getAttribute("lang") ?? this.closest("[lang]")?.getAttribute("lang") ?? this.ownerDocument.documentElement.lang);
    const words = wordsFor(language, this.#words);
    const row = this.#root.querySelector(".row");
    if (!row) return;
    row.setAttribute("aria-label", this.getAttribute("label") || words.group);
    const play = row.querySelector<HTMLButtonElement>('[data-act="play"]');
    const start = row.querySelector<HTMLButtonElement>('[data-act="start"]');
    const repeat = row.querySelector<HTMLButtonElement>('[data-act="repeat"]');
    if (play) {
      play.textContent = this.#playing ? words.pause : words.play;
      play.setAttribute("aria-pressed", String(this.#playing));
      play.disabled = false;
    }
    if (start) start.textContent = this.getAttribute("back-label") || words.start;
    if (repeat) {
      repeat.textContent = words.repeat;
      repeat.setAttribute("aria-pressed", String(this.#repeat));
    }
    const speeds = row.querySelector("kazoku-speed-buttons");
    speeds?.setAttribute("lang", language);
    row.querySelector("kazoku-time-scrubber")?.setAttribute("lang", language);
  }

  #dispatch(action: ReplayDetail["action"], reason: ReplayDetail["reason"]): void {
    this.dispatchEvent(new CustomEvent<ReplayDetail>(EVENT, { detail: { action, playing: this.#playing, repeat: this.#repeat, reason }, bubbles: true, composed: true }));
  }
}
