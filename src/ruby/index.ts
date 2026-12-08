import { escapeHtml } from "../page-frame/text.ts";

export const TAG = "kazoku-ruby";

/** A piece of the written text with its reading, or null when the split is unknown. */
export interface RubyPart {
  readonly char: string;
  readonly reading: string | null;
}

const KANJI = /\p{Script=Han}/u;

/** Escapes text and adds furigana using the supplied split or the whole reading. */
export function ruby(text: string, reading?: string | null, parts: readonly RubyPart[] = []): string {
  const base = escapeHtml(text);
  if (!reading?.trim() || !KANJI.test(text)) return base;

  if (parts.map((part) => part.char).join("") !== text ||
      parts.some((part) => part.char === "" || !part.reading?.trim())) {
    return `<ruby>${base}<rt>${escapeHtml(reading)}</rt></ruby>`;
  }

  let html = "";
  let open = false;
  for (const part of parts) {
    if (KANJI.test(part.char)) {
      if (!open) html += "<ruby>";
      open = true;
      html += `${escapeHtml(part.char)}<rt>${escapeHtml(part.reading!)}</rt>`;
    } else {
      if (open) html += "</ruby>";
      open = false;
      html += escapeHtml(part.char);
    }
  }
  return open ? `${html}</ruby>` : html;
}
