// The filter bar over a made-up list of constellations. The page owns the list and does the filtering; the bar only reports what the reader chose.
import "./dist/language-picker/define.js";
import "./dist/theme-switch/define.js";
import "./dist/filter-bar/define.js";

const $ = (id) => document.getElementById(id);
const MONTHS = [["jan", "Jan", "1月"], ["feb", "Feb", "2月"], ["mar", "Mar", "3月"], ["apr", "Apr", "4月"], ["may", "May", "5月"], ["jun", "Jun", "6月"], ["jul", "Jul", "7月"], ["aug", "Aug", "8月"], ["sep", "Sep", "9月"], ["oct", "Oct", "10月"], ["nov", "Nov", "11月"], ["dec", "Dec", "12月"]];
const GROUPS = [
  { id: "month", label: "Month", labelJa: "月", multiple: true, options: MONTHS.map(([value, label, labelJa]) => ({ value, label, labelJa })) },
  { id: "sky", label: "Sky", labelJa: "空", multiple: true, options: [{ value: "north", label: "North", labelJa: "北天" }, { value: "equator", label: "Equator", labelJa: "赤道付近" }, { value: "south", label: "South", labelJa: "南天" }] },
  { id: "kind", label: "Kind", labelJa: "種類", options: [{ value: "animal", label: "Animal", labelJa: "動物" }, { value: "person", label: "Person", labelJa: "人" }, { value: "object", label: "Object", labelJa: "もの" }] },
];
// name, Japanese name, the month it is best seen in an evening, the part of the sky, what it shows
const STARS = [
  ["Orion", "オリオン座", "jan", "equator", "person"], ["Taurus", "おうし座", "jan", "equator", "animal"], ["Canis Major", "おおいぬ座", "feb", "south", "animal"], ["Gemini", "ふたご座", "feb", "north", "person"],
  ["Lepus", "うさぎ座", "feb", "south", "animal"], ["Ursa Major", "おおぐま座", "apr", "north", "animal"], ["Leo", "しし座", "apr", "equator", "animal"], ["Hydra", "うみへび座", "apr", "equator", "animal"],
  ["Crux", "みなみじゅうじ座", "may", "south", "object"], ["Centaurus", "ケンタウルス座", "jun", "south", "animal"], ["Libra", "てんびん座", "jun", "south", "object"], ["Scorpius", "さそり座", "jul", "south", "animal"],
  ["Lyra", "こと座", "aug", "north", "object"], ["Aquila", "わし座", "aug", "equator", "animal"], ["Sagittarius", "いて座", "aug", "south", "person"], ["Cygnus", "はくちょう座", "sep", "north", "animal"],
  ["Pavo", "くじゃく座", "sep", "south", "animal"], ["Pegasus", "ペガスス座", "oct", "north", "animal"], ["Cassiopeia", "カシオペヤ座", "nov", "north", "person"], ["Andromeda", "アンドロメダ座", "nov", "north", "person"],
].map(([name, nameJa, month, sky, kind]) => ({ name, nameJa, month, sky, kind }));
const SAY = {
  en: { title: "filter bar", intro: "Choose Month, Sky or Kind. On a narrow screen one Filters button opens a sheet. The page shows the list; the bar only reports the choices.", panel: "The panel layout: one search line and one panel of filters", count: (n) => `${n} constellation${n === 1 ? "" : "s"}`, none: "No constellation matches." },
  ja: { title: "絞り込みバー", intro: "「月」「空」「種類」から選んで絞り込みます。画面が狭いときは、「絞り込み」ボタンでシートが開きます。一覧を表示するのはページ側で、バーは選んだ内容を知らせるだけです。", panel: "パネル表示：検索の1行と、条件をまとめた1つのパネル", count: (n) => `${n}件の星座`, none: "一致する星座はありません。" },
};
const language = () => (document.documentElement.lang === "ja" ? "ja" : "en");
const bar = $("bar");
let chosen = {};

function show() {
  const words = SAY[language()];
  const found = STARS.filter((star) => GROUPS.every((group) => (chosen[group.id] ?? []).length === 0 || chosen[group.id].includes(star[group.id])));
  bar.resultCount = found.length;
  $("count").textContent = found.length === 0 ? words.none : words.count(found.length);
  $("list").replaceChildren(...found.map((star) => {
    const item = document.createElement("li");
    const meta = document.createElement("span");
    meta.className = "meta";
    const month = GROUPS[0].options.find((one) => one.value === star.month);
    meta.textContent = ` · ${language() === "ja" ? month.labelJa : month.label}`;
    item.append(document.createTextNode(language() === "ja" ? star.nameJa : star.name), meta);
    return item;
  }));
}

bar.addEventListener("kazoku-filterchange", (event) => {
  chosen = event.detail.value;
  show();
});
bar.groups = GROUPS;
for (const element of document.querySelectorAll("[data-say]")) element.textContent = SAY[language()][element.dataset.say];
new globalThis.MutationObserver(() => {
  for (const element of document.querySelectorAll("[data-say]")) element.textContent = SAY[language()][element.dataset.say];
  show();
}).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
chosen = bar.value;
show();
