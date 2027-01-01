// The page frame on every demo page: the header line with its Home and Sheets links, and the credit line. The Menu in the header holds the theme and the links.
import "./dist/page-frame/define.js";
import "./dist/menu/define.js";

const docs = document.querySelector('a[href="docs/index.html"]');
if (docs) {
  const link = (lang) => { docs.href = lang === "ja" ? "docs/ja/index.html" : "docs/index.html"; };
  document.addEventListener("kazoku-languagechange", () => link(document.documentElement.lang));
  try { link(localStorage.getItem("kazoku-ui.page.lang")); } catch { /* Storage is optional. */ }
}
