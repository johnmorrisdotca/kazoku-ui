// The language choice without the element: the list of codes a page gives, each language's own name, the starting language and how a choice is applied.

/** The default codes. */
export const DEFAULT_LANGUAGES: readonly string[] = ["en", "ja"];
/** The attribute the choice is written to on the target. */
export const LANGUAGE_ATTRIBUTE = "lang";
/** The address parameter, with `address`. */
export const LANGUAGE_ADDRESS_KEY = "lang";
/** The localStorage key, with a bare `storage`. */
export const LANGUAGE_STORAGE_KEY = "kazoku-lang";

/** Each language's name in that language, for the family's codes. Other codes get their name from `Intl.DisplayNames`, else the code itself. */
export const OWN_NAMES: Readonly<Record<string, string>> = {
  en: "English",
  ja: "日本語",
  fr: "Français",
  de: "Deutsch",
  es: "Español",
  pt: "Português",
  it: "Italiano",
  nl: "Nederlands",
  sv: "Svenska",
  pl: "Polski",
  ru: "Русский",
  ko: "한국어",
  zh: "中文",
  "zh-hans": "简体中文",
  "zh-hant": "繁體中文",
  "zh-tw": "繁體中文",
};

const CODE = /^[a-z]{2,3}(-[a-z0-9]{2,8})*$/;

/** Normalizes a code such as "EN", "ja_JP" or " fr " to lower case with dashes. Returns `undefined` if it is not a language code. */
export function normaliseCode(value: string | null | undefined): string | undefined {
  const code = (value ?? "").trim().toLowerCase().replace(/_/g, "-");
  return CODE.test(code) ? code : undefined;
}

/** The codes of `languages="en ja fr"`: valid codes, without duplicates, in the order given. Defaults to `en` and `ja` if none are valid. */
export function parseLanguages(value: string | null | undefined): string[] {
  const codes: string[] = [];
  for (const word of (value ?? "").split(/[\s,]+/)) {
    const code = normaliseCode(word);
    if (code !== undefined && !codes.includes(code)) codes.push(code);
  }
  return codes.length > 0 ? codes : [...DEFAULT_LANGUAGES];
}

/** The entry of `list` matching a language tag: the tag itself, else its primary language ("ja-JP" is "ja"). `undefined` if the list has neither. */
export function matchLanguage(tag: string | null | undefined, list: readonly string[]): string | undefined {
  const code = normaliseCode(tag);
  if (code === undefined) return undefined;
  if (list.includes(code)) return code;
  const main = code.split("-")[0] as string;
  return list.find((entry) => entry === main) ?? list.find((entry) => entry.split("-")[0] === main);
}

/** A language's name in that language, from the first of: `names`, the family's table, `Intl.DisplayNames`, else the code. */
export function languageName(code: string, names: Readonly<Record<string, string>> = {}): string {
  const own = names[code] ?? OWN_NAMES[code];
  if (own !== undefined) return own;
  try {
    const name = new Intl.DisplayNames([code], { type: "language" }).of(code);
    if (name !== undefined && name !== code) return name.charAt(0).toLocaleUpperCase(code) + name.slice(1);
  } catch {
    /* the browser does not know the code */
  }
  return code;
}

/** The sources of the starting language, highest priority first. */
export interface StartingLanguage {
  list: readonly string[];
  /** The address' search string such as `?lang=ja`, read with `addressKey`. */
  search?: string;
  addressKey?: string;
  /** A localStorage-like object. A store that throws is treated as empty. */
  storage?: Pick<Storage, "getItem">;
  storageKey?: string;
  /** The page's starting value (the `value` attribute). */
  value?: string | null;
  /** The user's languages, most preferred first (`navigator.languages`). */
  preferred?: readonly string[];
  /** The target's current value. */
  current?: string | null;
}

/** The starting language, from the first of: the address, the store, `value`, the user's languages, the target's current value, then the first code. */
export function startingLanguage(from: StartingLanguage): string {
  const { list } = from;
  if (from.search !== undefined) {
    const asked = matchLanguage(new URLSearchParams(from.search).get(from.addressKey ?? LANGUAGE_ADDRESS_KEY), list);
    if (asked !== undefined) return asked;
  }
  if (from.storage !== undefined) {
    try {
      const kept = matchLanguage(from.storage.getItem(from.storageKey ?? LANGUAGE_STORAGE_KEY), list);
      if (kept !== undefined) return kept;
    } catch {
      /* storage is not available */
    }
  }
  const own = matchLanguage(from.value, list);
  if (own !== undefined) return own;
  for (const tag of from.preferred ?? []) {
    const wanted = matchLanguage(tag, list);
    if (wanted !== undefined) return wanted;
  }
  return matchLanguage(from.current, list) ?? (list[0] as string);
}

/** Writes the choice as `lang` on the target. */
export function applyLanguage(target: Element, code: string): void {
  target.setAttribute(LANGUAGE_ATTRIBUTE, code);
}
