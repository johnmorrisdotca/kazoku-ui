// Keyboard shortcuts that focus the box: parsing the `shortcut` attribute, matching key presses, and detecting presses that come from a text field.

export const editable = (target: EventTarget | undefined): boolean => {
  if (!(target instanceof HTMLElement)) return false;
  return /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable || /^(textbox|combobox|searchbox)$/.test(target.getAttribute("role") ?? "");
};

export interface Chord {
  key: string;
  ctrl: boolean;
  meta: boolean;
  mod: boolean;
  alt: boolean;
}

/** Parses a `shortcut` attribute: `/`, `mod+k`, `ctrl+k`, `meta+k`, `alt+s`. Separate several with spaces. `mod` is Control or Command. */
export function chordsOf(text: string | null): Chord[] {
  return (text ?? "")
    .split(/\s+/)
    .filter((token) => token !== "")
    .map((token) => {
      const parts = token === "+" ? ["+"] : token.toLowerCase().split("+");
      const key = parts[parts.length - 1] ?? "";
      const mods = parts.slice(0, -1);
      return { key, ctrl: mods.includes("ctrl"), meta: mods.includes("meta"), mod: mods.includes("mod"), alt: mods.includes("alt") };
    })
    .filter((chord) => chord.key !== "");
}

export function chordMatches(chord: Chord, event: KeyboardEvent): boolean {
  if (event.key.toLowerCase() !== chord.key) return false;
  if (chord.mod) return (event.ctrlKey || event.metaKey) && !event.altKey;
  return event.ctrlKey === chord.ctrl && event.metaKey === chord.meta && event.altKey === chord.alt;
}
