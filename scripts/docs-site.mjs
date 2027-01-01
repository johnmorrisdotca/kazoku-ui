import { buildDocsSite, DOCS_WORDS } from "@johnmorrisdotca/kazoku-ui/docs-site";
import { buildFamilyParts } from "@johnmorrisdotca/kazoku-ui/family-style";
import { check } from "./docs.mjs";
import { includeDemo } from "./family.mjs";

const problems = check();
if (problems.length) throw new Error(problems.join("\n"));

includeDemo();
DOCS_WORDS.en.englishOnly = "The reference descriptions and examples are in English. The headings and table of contents are in Japanese.";
DOCS_WORDS.en.untranslated = "This guide appears in English because it has not yet been translated into Japanese.";
DOCS_WORDS.ja.sizeLazy = "+ 必要なときに読み込む {count}個";
await buildFamilyParts();
await buildDocsSite();
console.log("site/ is ready");
