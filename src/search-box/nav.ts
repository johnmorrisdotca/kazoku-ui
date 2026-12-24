// State for the drawn rows, and the box's default settings and sizes. Nothing here touches the DOM beyond the types.
import type { PlanLine, SearchAction } from "./model.ts";

/** The lines the keyboard can highlight, in order. */
export type NavLine = Exclude<PlanLine, { type: "header" }>;

export interface NavEntry {
  line: NavLine;
  el: HTMLElement;
  actions: SearchAction[];
  buttons: HTMLButtonElement[];
  /** The row's text cell, which represents its first action, then one cell for each action (on a narrow screen the last is the Details action, which opens the preview). */
  main: HTMLElement;
  cells: HTMLElement[];
  /** The "more" button for the actions that do not fit, and how many actions are shown on the row's line (all of them unless the row is narrow). */
  more?: HTMLButtonElement;
  shown: number;
}

export type Mode = "idle" | "busy" | "answer" | "failed";

export const DEFAULT_DEBOUNCE = 120;
export const DEFAULT_PER_GROUP = 3;
export const DEFAULT_WINDOW = 20;
/** The minimum width of a row's name before actions move behind "more". */
export const MIN_NAME_WIDTH = 96;
/** The next batch is drawn when scrolling is within `NEAR_END` px of the end, or the highlight is within `NEAR_ROWS` rows of it. */
export const NEAR_END = 160;
export const NEAR_ROWS = 4;

export const whole = (value: string | null, fallback: number, min = 0): number => {
  const n = Number(value);
  return value !== null && value.trim() !== "" && Number.isInteger(n) && n >= min ? n : fallback;
};
