// The panel layout over made-up buildings. The page owns the search, the sort, the filtering and the numbers on the options; the part draws the line, the chips and the panel.
import "./dist/language-picker/define.js";
import "./dist/theme-switch/define.js";
import "./dist/filter-bar/define.js";
import { readRange } from "./dist/filter-bar/index.js";

const REGIONS = [["hokkaido", "Hokkaido", "北海道"], ["tohoku", "Tohoku", "東北"], ["kanto", "Kanto", "関東"], ["chubu", "Chubu", "中部"], ["kansai", "Kansai", "関西"], ["chugoku", "Chugoku", "中国地方"], ["shikoku", "Shikoku", "四国"], ["kyushu", "Kyushu", "九州"]];
const TYPES = [["tower", "Tower", "塔"], ["bridge", "Bridge", "橋"], ["hall", "Hall", "会館"], ["gate", "Gate", "門"]];
const CITIES = [["sapporo", "Sapporo", "札幌", "hokkaido"], ["hakodate", "Hakodate", "函館", "hokkaido"], ["sendai", "Sendai", "仙台", "tohoku"], ["aomori", "Aomori", "青森", "tohoku"], ["tokyo", "Tokyo", "東京", "kanto"], ["yokohama", "Yokohama", "横浜", "kanto"], ["nagoya", "Nagoya", "名古屋", "chubu"], ["kanazawa", "Kanazawa", "金沢", "chubu"], ["kyoto", "Kyoto", "京都", "kansai"], ["osaka", "Osaka", "大阪", "kansai"], ["hiroshima", "Hiroshima", "広島", "chugoku"], ["okayama", "Okayama", "岡山", "chugoku"], ["takamatsu", "Takamatsu", "高松", "shikoku"], ["matsuyama", "Matsuyama", "松山", "shikoku"], ["fukuoka", "Fukuoka", "福岡", "kyushu"], ["nagasaki", "Nagasaki", "長崎", "kyushu"]];
const MATERIALS = [["wood", "Wood", "木"], ["stone", "Stone", "石"], ["brick", "Brick", "れんが"], ["steel", "Steel", "鉄"]];
const ROOFS = [["tile", "Tile", "瓦"], ["copper", "Copper", "銅"], ["thatch", "Thatch", "かやぶき"]];
const options = (list) => list.map(([value, label, labelJa]) => ({ value, label, labelJa }));
const preset = (value, label, labelJa) => ({ value, label, labelJa });
const GROUPS = [
  { id: "status", label: "Show", labelJa: "表示", options: options([["standing", "Standing", "現存"], ["planned", "Planned", "計画中"], ["all", "All", "すべて"]]) },
  { id: "region", label: "Region", labelJa: "地方", multiple: true, limit: 5, options: options(REGIONS) },
  { id: "city", label: "City", labelJa: "都市", multiple: true, limit: 5, find: true, sort: "count", options: options(CITIES) },
  { id: "type", label: "Type", labelJa: "種類", multiple: true, options: options(TYPES) },
  { id: "height", label: "Height", labelJa: "高さ", range: { min: 0, max: 400, unit: "m" }, options: [preset("-99", "Under 100 m", "100m未満"), preset("100-199", "100–199 m", "100〜199m"), preset("200-", "200 m and over", "200m以上")] },
  { id: "year", label: "Built", labelJa: "完成", range: { min: 1900, max: 2030, unitJa: "年", digits: 4 }, options: [preset("-1979", "Before 1980", "1979年まで"), preset("1980-1999", "1980–1999", "1980〜1999年"), preset("2000-", "2000 and later", "2000年以降")] },
  { id: "material", label: "Material", labelJa: "素材", multiple: true, folded: true, options: options(MATERIALS) },
  { id: "roof", label: "Roof", labelJa: "屋根", multiple: true, folded: true, options: options(ROOFS) },
];
const BUILDINGS = Array.from({ length: 48 }, (_, i) => {
  const region = REGIONS[(i * 3) % REGIONS.length];
  const type = TYPES[(i + Math.floor(i / 5)) % TYPES.length];
  const cities = CITIES.filter((city) => city[3] === region[0]);
  return { city: cities[i % 5 === 0 ? 1 : 0][0], material: MATERIALS[(i * 5) % 7 % 4][0], roof: ROOFS[(i * 2) % 3][0], name: `${region[1]} ${type[1]} ${i + 1}`, nameJa: `${region[2]}の${type[2]}${i + 1}`, region: region[0], type: type[0], height: 20 + ((i * 47) % 340), year: 1925 + ((i * 29) % 100), status: i % 7 === 6 ? "planned" : "standing" };
});
const SAY = {
  en: { title: "filter panel", other: "The bar with chips and a sheet", note: 'With layout="panel", one line holds the page\'s own search field, a Filters button, the count of matches and Clear, and one panel holds every filter. The buildings in this list are made up.', search: "Search buildings", sort: "Sort", byName: "Name", byHeight: "Height", none: "No building matches.", search_chip: (q) => `Search: ${q}` },
  ja: { title: "絞り込みパネル", other: "チップとシートで選ぶ絞り込みバー", note: "layout=\"panel\"を指定すると、1行にページの検索欄、「絞り込み」ボタン、件数、「すべて解除」が並び、すべての条件は1つのパネルに入ります。一覧の建物は架空のものです。", search: "建物を検索", sort: "並べ替え", byName: "名前", byHeight: "高さ", none: "一致する建物はありません。", search_chip: (q) => `検索: ${q}` },
};

const $ = (id) => document.getElementById(id);
const language = () => (document.documentElement.lang === "ja" ? "ja" : "en");
const bar = $("panel-bar");
const search = $("panel-search");
let sort = "name";

const fits = (building, id, chosen) => {
  if (chosen.length === 0 || (id === "status" && chosen[0] === "all")) return true;
  if (id !== "height" && id !== "year") return chosen.includes(building[id]);
  const { from = 0, to = Number.POSITIVE_INFINITY } = readRange(chosen[0]) ?? {};
  return building[id] >= from && building[id] <= to;
};
const named = (building) => (language() === "ja" ? building.nameJa : building.name);
const matching = (value, skip) => BUILDINGS.filter((building) => `${building.name} ${building.nameJa}`.toLowerCase().includes(search.value.trim().toLowerCase()) && GROUPS.every(({ id }) => id === skip || fits(building, id, value[id])));

function show() {
  const words = SAY[language()];
  const value = bar.value;
  const found = matching(value).sort((a, b) => (sort === "height" ? b.height - a.height : named(a).localeCompare(named(b), language(), { numeric: true })));
  bar.resultCount = found.length;
  bar.totalCount = BUILDINGS.length;
  bar.counts = Object.fromEntries(GROUPS.map((group) => {
    const others = matching(value, group.id);
    return [group.id, Object.fromEntries(group.options.map((option) => [option.value, others.filter((building) => fits(building, group.id, [option.value])).length]))];
  }));
  const query = search.value.trim();
  bar.extraChips = query ? [{ id: "search", label: words.search_chip(query) }] : [];
  $("panel-none").hidden = found.length > 0;
  $("panel-list").replaceChildren(...found.slice(0, 8).map((building) => {
    const item = document.createElement("li");
    const meta = document.createElement("span");
    meta.className = "meta";
    meta.textContent = ` · ${building.height} m · ${building.year}`;
    item.append(named(building), meta);
    return item;
  }));
}

function say() {
  const words = SAY[language()];
  for (const element of document.querySelectorAll("[data-say]")) element.textContent = words[element.dataset.say];
  search.placeholder = words.search;
  search.setAttribute("aria-label", words.search);
}

bar.addEventListener("kazoku-filterchange", (event) => {
  if (event.detail.cleared || event.detail.removed === "search") search.value = "";
  show();
});
search.addEventListener("input", show);
for (const button of bar.querySelectorAll("[data-sort]")) {
  button.addEventListener("click", () => {
    sort = button.dataset.sort;
    for (const other of bar.querySelectorAll("[data-sort]")) other.setAttribute("aria-pressed", String(other === button));
    show();
  });
}
bar.value = { status: ["standing"] };
bar.groups = GROUPS;
say();
show();
new globalThis.MutationObserver(() => {
  say();
  show();
}).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
