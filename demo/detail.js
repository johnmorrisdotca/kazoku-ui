// The detail view: <kazoku-detail-view> lays the page's drawing, player, name and sections out; this page keeps which item is open in the address (?open=) and answers ← → and the buttons.
import "./dist/detail-view/define.js";
import "./dist/language-picker/define.js";
import "./dist/theme-switch/define.js";

const $ = (id) => document.getElementById(id);
const SAY = {
  en: { title: "detail view", back: "The view controls", intro: "Pick one. The drawing fills the screen's height, the player is under it, and the rest is in the tabs. ← and → move to the next one, Esc or Close goes back to the list, and the address keeps the one that is open.", play: "Play", turn: "Turn", about: "What it is, in a line or two.", draw: "How it is drawn, step by step.", similar: "Others like it.", use: "How to use it in a page.", mark: "Example" },
  ja: { title: "詳細ビュー", back: "表示の操作", intro: "一つ選んでください。絵は画面の高さいっぱいに広がり、その下に操作、残りはタブにあります。← と → で前後へ、Esc か「閉じる」で戻り、開いているものはアドレスに残ります。", play: "再生", turn: "回す", about: "これが何か、一、二行で。", draw: "どう描くか、順を追って。", similar: "似たもの。", use: "ページでの使い方。", mark: "例" },
};
const ITEMS = [
  { id: "disc", en: "Disc", ja: "円", reading: "えん", shape: '<circle cx="50" cy="50" r="40" class="a"/><circle cx="50" cy="50" r="16" class="b"/>' },
  { id: "tri", en: "Triangle", ja: "三角", reading: "さんかく", shape: '<path d="M50 10l42 74H8z" class="a"/><circle cx="50" cy="60" r="12" class="b"/>' },
  { id: "box", en: "Square", ja: "四角", reading: "しかく", shape: '<rect x="12" y="12" width="76" height="76" rx="8" class="a"/><rect x="34" y="34" width="32" height="32" class="b"/>' },
  { id: "bars", en: "Bars", ja: "縞", reading: "しま", shape: '<rect x="10" y="12" width="80" height="14" class="a"/><rect x="10" y="43" width="80" height="14" class="b"/><rect x="10" y="74" width="80" height="14" class="a"/>' },
  { id: "ring", en: "Ring", ja: "輪", reading: "わ", shape: '<circle cx="50" cy="50" r="38" fill="none" stroke="var(--face-a)" stroke-width="12"/>' },
];
const detail = $("detail");
const language = () => (document.documentElement.lang === "ja" ? "ja" : "en");
const say = (key) => SAY[language()][key];
const find = (id) => ITEMS.find((item) => item.id === id);
let open = null;

const shapeOf = (item, size = 56) => `<svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">${item.shape}</svg>`;
const paintList = () => {
  $("items").replaceChildren(...ITEMS.map((item) => {
    const li = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.testid = `item-${item.id}`;
    button.innerHTML = `${shapeOf(item)}<span></span>`;
    button.querySelector("span").textContent = language() === "ja" ? item.ja : item.en;
    button.addEventListener("click", () => show(item.id, true));
    li.append(button);

    return li;
  }));
};
const paintDetail = () => {
  const item = find(open);
  if (item === undefined) return;
  const ja = language() === "ja";
  $("shape").innerHTML = item.shape;
  $("shape").setAttribute("aria-label", ja ? item.ja : item.en);
  $("name").textContent = ja ? item.ja : item.en;
  $("other").textContent = ja ? `${item.en} · ${item.reading}` : `${item.ja} · ${item.reading}`;
  $("mark").textContent = say("mark");
  for (const key of ["play", "turn"]) $(key).textContent = say(key);
  for (const key of ["about", "draw", "similar", "use"]) $(key).textContent = say(key);
  const at = ITEMS.indexOf(item);
  detail.toggleAttribute("has-prev", at > 0);
  detail.toggleAttribute("has-next", at < ITEMS.length - 1);
};
const address = (id, push) => {
  const url = new URL(location.href);
  if (id === null) url.searchParams.delete("open");
  else url.searchParams.set("open", id);
  history[push ? "pushState" : "replaceState"](null, "", url);
};
// Showing an item that is open already swaps it in place; that is a new entry in the history, so that Back steps back through them.
function show(id, push) {
  if (find(id) === undefined) return;
  open = id;
  paintDetail();
  if (!detail.open) detail.open = true;
  if (push) address(id, true);
}

detail.addEventListener("kazoku-detailclose", (event) => {
  // Close is Back when the item was opened from the list in this visit; a direct link just goes to the list.
  event.preventDefault();
  detail.open = false;
  open = null;
  address(null, true);
});
detail.addEventListener("kazoku-detailstep", (event) => {
  const next = ITEMS[ITEMS.findIndex((item) => item.id === open) + event.detail.step];
  if (next !== undefined) show(next.id, true);
});
window.addEventListener("popstate", () => {
  const id = new URL(location.href).searchParams.get("open");
  if (find(id ?? "") === undefined) {
    detail.open = false;
    open = null;
  } else show(id, false);
});
const sayAll = () => {
  for (const node of document.querySelectorAll("[data-say]")) node.textContent = say(node.dataset.say);
  document.title = `Kazoku UI: ${say("title")}`;
  paintList();
  paintDetail();
};
new MutationObserver(sayAll).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
sayAll();
const first = new URL(location.href).searchParams.get("open");
if (first !== null) show(first, false);
