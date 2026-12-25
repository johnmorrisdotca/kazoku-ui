// The closest known word to a search that found nothing. It is loaded only then, and is the one place that imports Ludishtein.
import { closest } from "@johnmorrisdotca/ludishtein";

const fold = (text: string): string => text.normalize("NFKC").toLowerCase();

/** Numbers and codes, and kanji words of one or two characters, where one different character is another word. */
const leftAlone = (word: string): boolean => /[\p{N}_/\\@#]/u.test(word) || /^\p{Lu}{2,5}$/u.test(word) || (/\p{Script=Han}/u.test(word) && [...word].length < 3);

/**
 * The query with each unknown word changed to the closest of `words`, or `undefined` when a word has nothing close to it,
 * is a number or a code, or nothing changes. Up to five letters may be one edit away, a longer word two.
 */
export function didYouMean(query: string, words: readonly string[]): string | undefined {
  const known = new Set(words.map(fold));
  let changed = false;
  const out: string[] = [];
  for (const word of query.trim().split(/\s+/)) {
    if (known.has(fold(word))) {
      out.push(word);
      continue;
    }
    const length = [...word].length;
    if (length < 3 || length > 40 || leftAlone(word)) return undefined;
    const found = closest(word, words, length > 5 ? 2 : 1, { swaps: true, normalize: fold });
    if (found === undefined) return undefined;
    out.push(found.word);
    changed = true;
  }
  return changed ? out.join(" ") : undefined;
}
