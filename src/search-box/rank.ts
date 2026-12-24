// Ranks how well a name matches the query and finds the matched parts, so a page can sort its results and the element can highlight them.
// Nothing here touches the DOM, so it can be imported on a server. Matching ignores case, accents, full-width against half-width forms, and katakana against hiragana.

/** The ranks `rank` returns. A larger number is a better match. */
export const RANK = { none: 0, contains: 1, wordStart: 2, prefix: 3, exact: 4 } as const;

/** One of the numbers in `RANK`. */
export type Rank = (typeof RANK)[keyof typeof RANK];

/** A piece of a text: `match` is true for a part that matches the query. */
export interface Segment {
  text: string;
  match: boolean;
}

interface Folded {
  /** The folded text. */
  text: string;
  /** For each UTF-16 unit of `text`, the index in the original text where the character it came from starts. */
  from: number[];
  /** For each UTF-16 unit of `text`, the index in the original text where that character ends (a letter and its combining marks are one character). */
  to: number[];
}

/** Converts katakana to hiragana, so either script matches. */
const kana = (char: string): string => char.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

const ASCII = /^[\p{ASCII}]*$/u;
const MARKS = /[\u0300-\u036f]/g;
/** A letter with the marks that follow it (an accent, a half-width voiced or half-voiced mark), or marks with no letter before them. */
const CLUSTER = /[^\p{M}\uFF9E\uFF9F][\p{M}\uFF9E\uFF9F]*|[\p{M}\uFF9E\uFF9F]+/gu;

/**
 * Folds one character and its marks: compatibility forms (full-width letters, half-width katakana and their voiced marks) become plain ones, Latin accents are removed,
 * letters are lowercased and katakana becomes hiragana. Kana voicing marks are kept: か and が are different letters.
 */
function foldCluster(cluster: string): string {
  return kana(cluster.normalize("NFKC").normalize("NFD").replace(MARKS, "").normalize("NFC").toLowerCase());
}

/** Folds `text`. Plain ASCII, the usual case, only needs lowercasing. */
function foldText(text: string): string {
  if (ASCII.test(text)) return text.toLowerCase();
  let out = "";
  for (const match of text.matchAll(CLUSTER)) out += foldCluster(match[0]);
  return out;
}

function fold(text: string): Folded {
  let out = "";
  const from: number[] = [];
  const to: number[] = [];
  for (const match of text.matchAll(CLUSTER)) {
    const folded = foldCluster(match[0]);
    const start = match.index ?? 0;
    for (let i = 0; i < folded.length; i += 1) {
      from.push(start);
      to.push(start + match[0].length);
    }
    out += folded;
  }
  return { text: out, from, to };
}

/** The form of a query used for matching: folded, with runs of spaces made one and the ends trimmed. */
function needleOf(query: string): string {
  return foldText(query).replace(/\s+/g, " ").trim();
}

/** Whether a word can start at `at`: the start of the text, or after anything but a letter or digit. */
const startsWord = (text: string, at: number): boolean => at === 0 || !/[\p{L}\p{N}]/u.test(text[at - 1] ?? "");

function rankOne(needle: string, candidate: string): Rank {
  const hay = foldText(candidate).replace(/\s+/g, " ").trim();
  if (hay === needle) return RANK.exact;
  if (hay.startsWith(needle)) return RANK.prefix;
  let best: Rank = RANK.none;
  for (let at = hay.indexOf(needle); at >= 0; at = hay.indexOf(needle, at + 1)) {
    if (startsWord(hay, at)) return RANK.wordStart;
    best = RANK.contains;
  }
  return best;
}

/**
 * How well `query` matches a name or any of its aliases: `RANK.exact` (4) for the whole name, then `RANK.prefix` (3), `RANK.wordStart` (2) for the start of a later word,
 * `RANK.contains` (1), and `RANK.none` (0) for no match. The best of the name and the aliases counts. An empty query matches nothing.
 *
 * @example
 * rank("mar", "Mars"); // 3, a prefix
 * rank("ars", "Mars"); // 1, inside the name
 * rank("ｍａｒｓ", "Mars"); // 4, full-width letters fold to plain ones
 * rank("かたかな", "カタカナ"); // 4, katakana and hiragana fold together
 * rank("red planet", "Mars", ["Red Planet"]); // 4, an alias
 */
export function rank(query: string, name: string, aliases: readonly string[] = []): Rank {
  const needle = needleOf(query);
  if (needle === "") return RANK.none;
  let best: Rank = RANK.none;
  for (const candidate of [name, ...aliases]) {
    const one = rankOne(needle, candidate);
    if (one > best) best = one;
    if (best === RANK.exact) break;
  }
  return best;
}

/**
 * Splits `text` into pieces and marks the parts that match `query`. It looks for the whole query first, then for each word. Case, accents, width and kana
 * folding are as in `rank`, and the pieces always join back into `text` exactly. With no match there is one unmarked piece.
 *
 * @example
 * highlight("Mars Orbiter", "orb"); // [{ text: "Mars ", match: false }, { text: "Orb", match: true }, { text: "iter", match: false }]
 */
export function highlight(text: string, query: string): Segment[] {
  const needle = needleOf(query);
  if (text === "") return [];
  const folded = fold(text);
  const spans: Array<[number, number]> = [];
  const find = (word: string): void => {
    if (word === "") return;
    for (let at = folded.text.indexOf(word); at >= 0; at = folded.text.indexOf(word, at + word.length)) {
      spans.push([at, at + word.length]);
    }
  };
  find(needle);
  if (spans.length === 0) for (const word of needle.split(" ")) find(word);
  if (spans.length === 0) return [{ text, match: false }];
  // map back to the original text: a span starts at its first character and ends after its last one, with the marks that follow it
  const ranges = spans.map(([a, b]): [number, number] => [folded.from[a] ?? 0, folded.to[b - 1] ?? text.length]).sort((x, y) => x[0] - y[0]);
  const merged: Array<[number, number]> = [];
  for (const range of ranges) {
    const last = merged[merged.length - 1];
    if (last !== undefined && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
    else merged.push([range[0], range[1]]);
  }
  const out: Segment[] = [];
  let at = 0;
  for (const [a, b] of merged) {
    if (a > at) out.push({ text: text.slice(at, a), match: false });
    out.push({ text: text.slice(a, b), match: true });
    at = b;
  }
  if (at < text.length) out.push({ text: text.slice(at), match: false });
  return out;
}
