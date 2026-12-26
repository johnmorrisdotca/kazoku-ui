// <kazoku-time-scrubber>: a date slider that goes from years down to days, and a date field. The page listens for `kazoku-timechange` and applies the time itself.
// The slider's track shows the whole range at the Year scale, the current year at the Month scale and the current month at the Day scale, so a finger can select a single day.
// Arrow keys step by one unit of the scale, Page Up and Page Down by one unit of the next larger scale, and Home and End go to the ends. Drag with a mouse, finger or pen; nothing requires hover.
import { applyParams, createAddressWriter, readParam } from "../address-state/address.ts";
import { adoptStyles } from "../shared/adopt.ts";
import { followLanguage } from "../shared/language.ts";
import { watchScheme } from "../shared/scheme.ts";
import { EVENT, TAG } from "./index.ts";
import { applyMove, clamp, DATE_KEY, DEFAULT_FROM, DEFAULT_TO, fieldText, fractionOf, hasTime, INSTANT_SCALES, isoDate, isoInstant, keyMove, momentAt, parseDate, parseInstant, SCALES, SHORT_RANGE_MS, scaleOf, ticksFor, valueText, windowFor, type Scale } from "./scale.ts";
import { STYLES } from "./styles.ts";
import { languageOf, type Language, type ScrubberWords, wordsFor } from "./words.ts";

export { EVENT, TAG };

/** The `detail` of the `kazoku-timechange` event. */
export interface TimeChangeDetail {
  /** The moment, in milliseconds since 1970 (UTC midnight of the day, or the instant in an instant range). */
  value: number;
  /** The same day as `2026-11-17`. */
  date: string;
  /** The moment as ISO 8601 in UTC, `2026-11-17T09:30:00Z` (midnight of the day for a day-only range). */
  instant: string;
  scale: Scale;
  /** `init` (once, at startup), `user` (the slider, a key, a scale button or the field) or `set` (a property or attribute). */
  reason: "init" | "user" | "set";
}

/**
 * Attributes: `from` and `to` (the range, `YYYY-MM-DD`; 1900-01-01 to 2100-12-31 by default), `value` (the day), `scale` (`year`, `month` or `day`),
 * `instant` (an instant range: also on when `from` or `to` has a time, `2026-11-17T09:30:00Z`; `value` may then have one too, the scales add `hour` and `minute`, and the field shows the UTC time of day),
 * `no-field` (the slider alone), `address` and `address-key` (`date` by default; the scale is kept under `<key>-scale`), `label`, `lang`, `theme`.
 * Properties: `value` (milliseconds), `scale`, `words`. The part does not draw the page's scene.
 */
export class TimeScrubberElement extends HTMLElement {
  static observedAttributes = ["from", "to", "value", "scale", "no-field", "instant", "lang", "label"];

  #root: ShadowRoot;
  #value = 0;
  #scale: Scale = "year";
  #ready = false;
  #styled = false;
  #words: Partial<ScrubberWords> = {};
  #writer = createAddressWriter({ delay: 0 });
  #stop: (() => void) | undefined;
  #drag: number | undefined;
  #invalid = false;
  #drawnInstant = false;

  constructor() {
    super();
    this.#root = this.attachShadow({ mode: "open" });
  }

  /** Whether the range is in instants (UTC time of day), not whole days: the `instant` attribute, or a `from` or `to` with a time. */
  get #instant(): boolean {
    return this.hasAttribute("instant") || hasTime(this.getAttribute("from")) || hasTime(this.getAttribute("to"));
  }

  #read(text: string | null | undefined): number | null {
    return this.#instant ? parseInstant(text) : parseDate(text);
  }

  get #from(): number {
    return this.#read(this.getAttribute("from")) ?? parseDate(DEFAULT_FROM)!;
  }

  get #to(): number {
    return Math.max(this.#read(this.getAttribute("to")) ?? parseDate(DEFAULT_TO)!, this.#from);
  }

  /** Whether the time of day is shown: always in the hour and minute scales, and in every scale when the range is under three days. */
  get #timed(): boolean {
    return this.#instant && (this.#scale === "hour" || this.#scale === "minute" || this.#to - this.#from < SHORT_RANGE_MS);
  }

  /** The day, in milliseconds since 1970 (UTC). Setting it limits it to the range and reports `set`. */
  get value(): number {
    return this.#value;
  }

  set value(next: number) {
    this.#move(next, this.#scale, "set");
  }

  /** `year`, `month` or `day`. */
  get scale(): Scale {
    return this.#scale;
  }

  set scale(next: Scale) {
    this.#move(this.#value, scaleOf(next), "set");
  }

  /** Overrides the built-in labels. */
  set words(words: Partial<ScrubberWords>) {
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
    const keys = this.#keys();
    const fromAddress = this.hasAttribute("address");
    const asked = (fromAddress ? this.#read(readParam(keys.date)) : null) ?? this.#read(this.getAttribute("value")) ?? this.#from;
    this.#scale = scaleOf((fromAddress ? readParam(keys.scale) : null) ?? this.getAttribute("scale"), this.#instant);
    this.#value = clamp(asked, this.#from, this.#to);
    this.#render();
    this.#ready = true;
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
    if (!this.#ready) return;
    if (name === "value") {
      const next = this.#read(value);
      if (next !== null) this.#move(next, this.#scale, "set");
    } else if (name === "scale") this.#move(this.#value, scaleOf(value, this.#instant), "set");
    else if (name === "from" || name === "to" || name === "instant") {
      if (this.#instant !== this.#drawnInstant) this.#render();
      this.#move(this.#value, this.#instant || !["hour", "minute"].includes(this.#scale) ? this.#scale : "day", "set");
    } else if (name === "no-field") this.#render();
    else this.#paint();
  }

  #keys(): { date: string; scale: string } {
    const key = this.getAttribute("address-key") || DATE_KEY;
    return { date: key, scale: `${key}-scale` };
  }

  /** Moves to a day and scale, limits both to allowed values and reports a change. */
  #move(next: number, scale: Scale, reason: "user" | "set"): void {
    const value = clamp(Number.isFinite(next) ? next : this.#value, this.#from, this.#to);
    const changed = value !== this.#value || scale !== this.#scale;
    this.#value = value;
    this.#scale = scale;
    this.#invalid = false;
    this.#paint();
    if (!changed) return;
    this.#write();
    this.#dispatch(reason);
  }

  #write(): void {
    if (!this.hasAttribute("address")) return;
    const keys = this.#keys();
    this.#writer.write((search) => applyParams(search, { [keys.date]: this.#instant ? isoInstant(this.#value) : isoDate(this.#value), [keys.scale]: this.#scale === "year" ? null : this.#scale }));
  }

  #language(): Language {
    return languageOf(this.getAttribute("lang") ?? this.closest("[lang]")?.getAttribute("lang") ?? this.ownerDocument.documentElement.lang);
  }

  #render(): void {
    const doc = this.ownerDocument;
    const wrap = doc.createElement("div");
    wrap.className = "wrap";
    wrap.setAttribute("role", "group");
    const slider = doc.createElement("div");
    slider.className = "slider";
    const track = doc.createElement("div");
    track.className = "track";
    track.tabIndex = 0;
    track.setAttribute("role", "slider");
    track.setAttribute("part", "slider");
    track.append(this.#el("span", "fill"), this.#el("span", "thumb"));
    track.addEventListener("keydown", (event) => this.#onKey(event));
    track.addEventListener("pointerdown", (event) => this.#onDown(event, track));
    track.addEventListener("pointermove", (event) => this.#onDrag(event, track));
    track.addEventListener("pointerup", (event) => this.#onUp(event, track));
    track.addEventListener("pointercancel", (event) => this.#onUp(event, track));
    track.addEventListener("lostpointercapture", () => { this.#drag = undefined; track.removeAttribute("data-drag"); });
    slider.append(track, this.#el("div", "ticks"));
    const scales = doc.createElement("div");
    scales.className = "seg scales";
    scales.setAttribute("role", "group");
    this.#drawnInstant = this.#instant;
    for (const scale of this.#instant ? INSTANT_SCALES : SCALES) {
      const button = doc.createElement("button");
      button.type = "button";
      button.dataset.scale = scale;
      button.setAttribute("part", `scale-${scale}`);
      button.addEventListener("click", () => this.#move(this.#value, scale, "user"));
      scales.append(button);
    }
    wrap.append(slider, scales);
    if (!this.hasAttribute("no-field")) {
      const field = doc.createElement("input");
      field.className = "field";
      field.type = "text";
      field.inputMode = this.#instant ? "text" : "numeric";
      if (this.#instant) field.dataset.instant = "";
      field.autocomplete = "off";
      field.spellcheck = false;
      field.setAttribute("part", "field");
      field.addEventListener("keydown", (event) => {
        if (event.isComposing || event.keyCode === 229) return;
        if (event.key === "Enter") this.#commit(field);
        else if (event.key === "Escape") {
          this.#invalid = false;
          this.#paint();
        }
      });
      field.addEventListener("change", () => this.#commit(field));
      const msg = this.#el("p", "msg");
      msg.setAttribute("role", "status");
      msg.id = "msg";
      wrap.append(field, msg);
    }
    this.#root.replaceChildren(wrap);
    this.#paint();
  }

  #el(tag: string, className: string): HTMLElement {
    const node = this.ownerDocument.createElement(tag);
    node.className = className;
    return node;
  }

  #commit(field: HTMLInputElement): void {
    const next = this.#read(field.value);
    if (next === null) {
      this.#invalid = true;
      this.#paint(false);
      return;
    }
    this.#move(next, this.#scale, "user");
    field.value = fieldText(this.#value, this.#language(), this.#instant);
  }

  #onKey(event: KeyboardEvent): void {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const move = keyMove(event.key, this.#scale);
    if (!move) return;
    event.preventDefault();
    this.#move(applyMove(this.#value, move, this.#from, this.#to, this.#instant), this.#scale, "user");
  }

  #at(event: PointerEvent, track: HTMLElement): number {
    const box = track.getBoundingClientRect();
    const fraction = box.width > 0 ? (event.clientX - box.left) / box.width : 0;
    return momentAt(fraction, this.#scale, this.#value, this.#from, this.#to, this.#instant);
  }

  #onDown(event: PointerEvent, track: HTMLElement): void {
    if (event.button > 0 && event.pointerType === "mouse") return;
    this.#drag = event.pointerId;
    try {
      track.setPointerCapture?.(event.pointerId);
    } catch {
      // A pointer the browser no longer tracks cannot be captured; the drag still follows the events it receives.
    }
    track.setAttribute("data-drag", "");
    track.focus({ preventScroll: true });
    this.#move(this.#at(event, track), this.#scale, "user");
  }

  #onDrag(event: PointerEvent, track: HTMLElement): void {
    if (this.#drag !== event.pointerId) return;
    this.#move(this.#at(event, track), this.#scale, "user");
  }

  #onUp(event: PointerEvent, track: HTMLElement): void {
    if (this.#drag !== event.pointerId) return;
    this.#drag = undefined;
    track.removeAttribute("data-drag");
    try {
      track.releasePointerCapture?.(event.pointerId);
    } catch {
      // Already released.
    }
  }

  /** Draws the state. `resetField` is false while an invalid entry is shown, so the user's text remains for correction. */
  #paint(resetField = true): void {
    const language = this.#language();
    const words = wordsFor(language, this.#words);
    const wrap = this.#root.querySelector(".wrap");
    if (!wrap) return;
    wrap.setAttribute("aria-label", this.getAttribute("label") || words.group);
    const window = windowFor(this.#value, this.#scale, this.#from, this.#to, this.#instant);
    const timed = this.#timed;
    const fraction = fractionOf(this.#value, window);
    const track = wrap.querySelector<HTMLElement>(".track")!;
    track.setAttribute("aria-label", words.slider);
    track.setAttribute("aria-valuemin", String(this.#from));
    track.setAttribute("aria-valuemax", String(this.#to));
    track.setAttribute("aria-valuenow", String(this.#value));
    track.setAttribute("aria-valuetext", valueText(this.#value, this.#scale, language, timed));
    const pct = `${(fraction * 100).toFixed(3)}%`;
    wrap.querySelector<HTMLElement>(".thumb")!.style.left = pct;
    wrap.querySelector<HTMLElement>(".fill")!.style.width = pct;
    wrap.querySelector(".ticks")!.replaceChildren(
      ...ticksFor(window, this.#scale, language, this.#instant).map((tick) => {
        const span = this.ownerDocument.createElement("span");
        span.textContent = tick.label;
        span.style.left = `${(tick.fraction * 100).toFixed(3)}%`;
        span.setAttribute("aria-hidden", "true");
        return span;
      }),
    );
    wrap.querySelector(".scales")!.setAttribute("aria-label", words.scales);
    for (const button of wrap.querySelectorAll<HTMLButtonElement>("button[data-scale]")) {
      const scale = button.dataset.scale as Scale;
      button.textContent = words[scale];
      button.setAttribute("aria-pressed", String(scale === this.#scale));
    }
    const field = wrap.querySelector<HTMLInputElement>(".field");
    if (field) {
      field.setAttribute("aria-label", words.field);
      if (resetField) field.value = fieldText(this.#value, language, this.#instant);
      field.setAttribute("aria-invalid", String(this.#invalid));
      if (this.#invalid) field.setAttribute("aria-describedby", "msg");
      else field.removeAttribute("aria-describedby");
      const msg = wrap.querySelector<HTMLElement>(".msg")!;
      msg.textContent = this.#invalid ? words.invalid : "";
      msg.hidden = !this.#invalid;
    }
  }

  #dispatch(reason: TimeChangeDetail["reason"]): void {
    this.dispatchEvent(new CustomEvent<TimeChangeDetail>(EVENT, { detail: { value: this.#value, date: isoDate(this.#value), instant: isoInstant(this.#value), scale: this.#scale, reason }, bubbles: true, composed: true }));
  }
}
