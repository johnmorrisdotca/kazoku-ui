// An element's language, found as the page-frame parts find it: its own `lang`, else the nearest ancestor's, else the page's. It can change when <html lang> changes.
export type Language = "en" | "ja" | "fr";

/** The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else. */
export const languageOf = (lang: string | null | undefined): Language => (/^fr\b/i.test(lang ?? "") ? "fr" : /^ja\b/i.test(lang ?? "") ? "ja" : "en");

/** The element's current language. */
export function languageFor(element: HTMLElement): Language {
  return languageOf(element.getAttribute("lang") ?? element.closest("[lang]")?.getAttribute("lang") ?? element.ownerDocument.documentElement.lang);
}

/** Calls `render` each time <html lang> changes; returns a function that stops watching. */
export function followLanguage(element: HTMLElement, render: () => void): () => void {
  const observer = new MutationObserver(render);
  observer.observe(element.ownerDocument.documentElement, { attributes: true, attributeFilter: ["lang"] });
  return () => observer.disconnect();
}
