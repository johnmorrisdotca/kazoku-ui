import { DOCS_WORDS } from "@johnmorrisdotca/kazoku-ui/docs-site";
import { FAMILY_SCRIPT, FAMILY_WORDS, familyFooter, familyHeader, familyUnreviewed, withFamilyTabs } from "@johnmorrisdotca/kazoku-ui/family-template";
import site from "../docs/site.json" with { type: "json" };
import { id, includeDemo } from "./family.mjs";

includeDemo();

const SAY = {
  en: {
    ...FAMILY_WORDS.en,
    pitch: site.pitch.en, name: site.name.en, nameLink: DOCS_WORDS.en.nameLink, docs: DOCS_WORDS.en.docsPill,
    sheets: "Printable sheets", parts: "Parts",
    model: "Model", shuttle: "Shuttle", saturn: "Saturn", scene: "3D view", copy: "Copy",
    intro: "Drag to rotate the model. To pan, use the arrows or the wheel, or drag while holding Space, Ctrl or Command.",
    foot: "The view controls report each change. The page draws the model.",
  },
  ja: {
    ...FAMILY_WORDS.ja,
    pitch: site.pitch.ja, name: site.name.ja, nameLink: DOCS_WORDS.ja.nameLink, docs: DOCS_WORDS.ja.docsPill,
    sheets: "印刷用シート", parts: "部品",
    model: "モデル", shuttle: "シャトル", saturn: "土星", scene: "3D表示", copy: "コピー",
    intro: "ドラッグするとモデルが回ります。表示を動かすには、矢印やホイールを使うか、スペースキー、Ctrlキー、Commandキーのどれかを押しながらドラッグします。",
    foot: "操作部品が変更を伝えると、ページがモデルを描きます。",
  },
};

export function demoPage(html) {
  const cards = "cards/";
  const links = [{ href: "docs/index.html", say: "docs" }, { href: "print.html", say: "sheets" }];
  const header = familyHeader({ id, links });
  const footer = familyFooter({ id, cards, creditsHref: "#credits" });
  return withFamilyTabs(html, { id, cards, api: "api.html" })
    .replace("<!--family:header-->", () => header + familyUnreviewed({ id }))
    .replace("<!--family:footer-->", () => footer)
    .replace("<!--family:script-->", () => `<script>${FAMILY_SCRIPT}
globalThis.familyLanguage({ id: "${id}", words: ${JSON.stringify(SAY)} });</script>`)
    .replace('src="cards/kazoku-ui.webp"', 'src="shuttle-front.webp"')
    .replace("data-family-copy=", 'data-say-label="copy" data-family-copy=');
}
