// The page frame without the elements: a page's text, its title and description for a build, the HTML of the header, credit line and footer, and a check for built pages.
// Nothing here touches the DOM until a function is given a document, so you can import it on a server or in a build script.
export const TAG = "kazoku-page-header";
export const CREDITS_TAG = "kazoku-page-credits";
export const FOOTER_TAG = "kazoku-page-footer";
export { pageProblems, type PageCheckOptions } from "./check.ts";
export { type CreditPart } from "../shared/credit-parts.ts";
export { pageCreditsHtml, pageFooterHtml, pageHeaderHtml, type PageCredits, type PageCreditsOptions, type PageFooterOptions, type PageHeaderOptions } from "./html.ts";
export { samePage } from "./link.ts";
export { applyPageMeta, pageHeadHtml, watchPageMeta } from "./meta.ts";
export { escapeHtml, pageTitle, pickText, type PageText, type PageTexts } from "./text.ts";
export { languageOf, WORDS, wordsFor, type Language, type PageFrameWords } from "./words.ts";
export { creditsText, licenceText, type DoorCredit, type DoorSourceInfo } from "../shared/door.ts";
