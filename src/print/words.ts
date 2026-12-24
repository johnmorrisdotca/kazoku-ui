// The text on a printed sheet, in English, Japanese and French. A test checks that every key is in all three. The Japanese uses plain, everyday words, mostly in hiragana, for children.
export interface PrintWords {
  /** The label before the line where a child writes their name. */
  name: string;
  region: string;
  flag: string;
  latitudeBand: string;
  season: string;
  level: string;
  language: string;
  version: string;
  date: string;
  address: string;
  /** "Page {n} of {total}" with the numbers filled in by `pageOf`. */
  page: string;
  glue: string;
  cut: string;
  tileOf: string;
  button: string;
  qr: string;
}

export type Language = "en" | "ja" | "fr";

export const WORDS: Record<Language, PrintWords> = {
  en: {
    name: "Name:", region: "Region", flag: "Flag", latitudeBand: "Latitude band", season: "Season", level: "Level", language: "Language", version: "Version", date: "Date", address: "Address",
    page: "Page {n} of {total}", glue: "Glue strip", cut: "Cut along the corner marks. Glue each page over the glue strip of the page next to it.", tileOf: "Row {row}, column {column}", button: "Print / save PDF", qr: "QR code of the address",
  },
  ja: {
    name: "なまえ：", region: "ちいき", flag: "はた", latitudeBand: "いどの おび", season: "きせつ", level: "レベル", language: "ことば", version: "バージョン", date: "ひづけ", address: "アドレス",
    page: "{n} / {total} ページ", glue: "のりしろ", cut: "すみの しるしに そって きります。となりの ページの のりしろに かさねて はります。", tileOf: "{row} だんめ、{column} れつめ", button: "いんさつ / PDFで ほぞん", qr: "アドレスの QRコード",
  },
  fr: {
    name: "Nom\u00a0:", region: "Région", flag: "Drapeau", latitudeBand: "Bande de latitude", season: "Saison", level: "Niveau", language: "Langue", version: "Version", date: "Date", address: "Adresse",
    page: "Page {n} de {total}", glue: "Bande de collage", cut: "Découpez le long des repères aux coins. Collez chaque page sur la bande de collage de la page voisine.", tileOf: "Rangée {row}, colonne {column}", button: "Imprimer / enregistrer en PDF", qr: "Code QR de l'adresse",
  },
};

/** The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else. */
export const languageOf = (lang: string | null | undefined): Language => (/^fr\b/i.test(lang ?? "") ? "fr" : /^ja\b/i.test(lang ?? "") ? "ja" : "en");

export const wordsFor = (language: Language, overrides: Partial<PrintWords> = {}): PrintWords => ({ ...WORDS[language], ...overrides });

/** "Page 2 of 6" (or "2 / 6 ページ"). */
export const pageOf = (words: PrintWords, n: number, total: number): string => words.page.replace("{n}", String(n)).replace("{total}", String(total));
