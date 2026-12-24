// The labels, in English, Japanese and French. A test checks that every key is in all three.
export interface SaveWords {
  group: string;
  png: string;
  svg: string;
  saved: string;
  failed: string;
}

export type Language = "en" | "ja" | "fr";

export const WORDS: Record<Language, SaveWords> = {
  en: { group: "Save image", png: "Save PNG", svg: "Save SVG", saved: "Saved", failed: "Could not save" },
  ja: { group: "画像を保存", png: "PNGで保存", svg: "SVGで保存", saved: "保存しました", failed: "保存できませんでした" },
  fr: { group: "Enregistrer l'image", png: "Enregistrer en PNG", svg: "Enregistrer en SVG", saved: "Enregistré", failed: "Enregistrement impossible" },
};

/** The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else. */
export const languageOf = (lang: string | null | undefined): Language => (/^fr\b/i.test(lang ?? "") ? "fr" : /^ja\b/i.test(lang ?? "") ? "ja" : "en");

export const wordsFor = (language: Language, overrides: Partial<SaveWords> = {}): SaveWords => ({ ...WORDS[language], ...overrides });
