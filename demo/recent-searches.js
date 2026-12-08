import "./dist/language-picker/define.js";
import "./dist/theme-switch/define.js";
import "./dist/recent-searches/define.js";
import { filterSearches } from "./dist/recent-searches/index.js";

const WORDS = {
  en: { title: "Tree catalogue", label: "Tree name", search: "Search", results: "Results", empty: "No matches", trees: ["Pine", "Japanese cedar", "Japanese cypress", "Japanese maple"] },
  ja: { title: "樹木目録", label: "木の名前", search: "検索", results: "検索結果", empty: "一致する木はありません", trees: ["マツ", "スギ", "ヒノキ", "イロハモミジ"] },
};
const form = document.getElementById("search");
const input = document.getElementById("query");
const output = document.getElementById("results");
const recent = document.querySelector("kazoku-recent-searches");
const language = document.querySelector("kazoku-language-picker");
let searched = "";

function showResults() {
  const words = WORDS[document.documentElement.lang] ?? WORDS.en;
  const matches = filterSearches(words.trees, searched);
  output.textContent = searched ? matches.join(" · ") || words.empty : "";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  searched = input.value.trim();
  recent.remember(searched);
  showResults();
});
recent.addEventListener("kazoku-recentpick", () => form.requestSubmit());

language.addEventListener("kazoku-languagechange", ({ detail }) => {
  const words = WORDS[detail.lang];
  for (const element of document.querySelectorAll("[data-say]")) element.textContent = words[element.dataset.say];
  showResults();
});
