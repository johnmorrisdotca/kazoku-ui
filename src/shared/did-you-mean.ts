// The closest known word to a search. It is loaded only when a search asks for it, and is the one place that imports Ludishtein.
import { closest } from "@johnmorrisdotca/ludishtein/small";

const fold = (text: string): string => text.normalize("NFKC").toLowerCase();

/** Numbers and codes, and kanji words of one or two characters, where one different character is another word. */
const leftAlone = (word: string): boolean => /[\p{N}_/\\@#]/u.test(word) || /^\p{Lu}{2,5}$/u.test(word) || (/\p{Script=Han}/u.test(word) && [...word].length < 3);

const JAPANESE = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}ー々]/u;

/** The words of a phrase typed into a site's search: a run of Japanese, or what stands between spaces and punctuation. */
const PIECES = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー々]+|(?:(?![\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー々])[^\s.\-_()[\]{}'"“”‘’,:;!?/\\<>=`|+*&、。・「」（）：？！])+/gu;

/** A word with a plural, past or -ing ending taken off, each way English may have added it. */
function stems(word: string): string[] {
  const out: string[] = [];
  if (word.endsWith("ies") || word.endsWith("ied")) out.push(`${word.slice(0, -3)}y`);
  if (/(?:s|x|z|ch|sh)es$/.test(word)) out.push(word.slice(0, -2));
  if (/[^s]s$/.test(word)) out.push(word.slice(0, -1));
  const base = /^(.{2,})(?:ed|ing)$/.exec(word)?.[1];
  if (base === undefined) return out;
  // "upgrade" drops its e before the ending, so "upgradeing" is not a form of it.
  if (!/[^e]e$/.test(base)) out.push(base, `${base}e`);
  if (/(.)\1$/.test(base)) out.push(base.slice(0, -1));
  return out;
}

/**
 * Whether a typed word is in a site's text: `latin` is every Latin word of the pages, once, with spaces between, and
 * `japanese` their runs of Japanese. The beginning of a word counts, so nothing is said while one is being typed.
 */
export function knownIn(latin: string, japanese: string): (word: string) => boolean {
  const words = latin.split(" ").sort();
  const whole = new Set(words);
  return (typed) => {
    const word = fold(typed);
    if (JAPANESE.test(word)) return japanese.includes(word);
    let low = 0;
    let high = words.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if ((words[middle] as string) < word) low = middle + 1;
      else high = middle;
    }
    return words[low]?.startsWith(word) === true || stems(word).some((stem) => whole.has(stem));
  };
}

/**
 * The query with each unknown word changed to the closest of `words`, or `undefined` when a word has nothing close to it,
 * is a number or a code, or nothing changes. Up to five letters may be one edit away, a longer word two. With `inText`,
 * a word it finds is known too, and the query is read word by word through hyphens, dots and Japanese.
 */
export function didYouMean(query: string, words: readonly string[], inText?: (word: string) => boolean): string | undefined {
  const known = new Set(words.map(fold));
  let changed = false;
  let lost = false;
  const out = query.trim().replace(inText === undefined ? /\S+/g : PIECES, (word) => {
    if (known.has(fold(word)) || inText?.(word) === true) return word;
    const length = [...word].length;
    const found = length < 3 || length > 40 || leftAlone(word) ? undefined : closest(word, words, length > 5 ? 2 : 1, { swaps: true, normalize: fold });
    if (found === undefined) lost = true;
    else changed = true;
    return found?.word ?? word;
  });
  return changed && !lost ? out.replace(/\s+/g, " ") : undefined;
}
