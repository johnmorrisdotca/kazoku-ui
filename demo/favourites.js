// The favourites over a made-up short list. The page gives each heart its id, kind, titles and link; the part keeps the list on the device.
import "./dist/language-picker/define.js";
import "./dist/theme-switch/define.js";
import "./dist/favourites/define.js";
import { favouriteId } from "./dist/favourites/index.js";

const STORE = "kazoku-demo-favourites";
const THINGS = [
  ["wakusei", "body", "mars", "Mars", "火星"], ["wakusei", "body", "titan", "Titan", "タイタン"], ["wakusei", "body", "europa", "Europa", "エウロパ"],
  ["hoshi", "star", "HR2491", "Sirius", "シリウス"], ["hoshi", "star", "HR2061", "Betelgeuse", "ベテルギウス"], ["hoshi", "deep-sky", "M31", "Andromeda Galaxy", "アンドロメダ銀河"],
].map(([pkg, kind, key, title, titleJa]) => ({ id: favouriteId(pkg, kind, key), kind, title, titleJa }));
const KINDS = { body: { en: "Planets and moons", ja: "惑星と衛星" }, star: { en: "Stars", ja: "恒星" }, "deep-sky": { en: "Deep sky", ja: "星雲・星団・銀河" } };
const SAY = {
  en: { title: "favourites", intro: "Press a heart to save an item. The list below shows the saved items: search it, add a note, remove one, or export them all." },
  ja: { title: "お気に入り", intro: "ハートを押すと、気に入ったものを残せます。下の一覧は同じ保存先を使っています。検索したり、メモを付けたり、外したり、まとめて書き出したりできます。" },
};
const language = () => (document.documentElement.lang === "ja" ? "ja" : "en");

function show() {
  for (const element of document.querySelectorAll("[data-say]")) element.textContent = SAY[language()][element.dataset.say];
  const kind = (one) => KINDS[one.kind][language()];
  document.getElementById("things").replaceChildren(...THINGS.map((one) => {
    const item = document.createElement("li");
    const name = document.createElement("span");
    name.append(document.createTextNode(language() === "ja" ? one.titleJa : one.title));
    const meta = document.createElement("span");
    meta.className = "meta";
    meta.textContent = ` · ${kind(one)}`;
    name.append(meta);
    const heart = document.createElement("kazoku-favourite-button");
    heart.setAttribute("favourite-id", one.id);
    heart.setAttribute("kind", one.kind);
    heart.setAttribute("title", one.title);
    heart.setAttribute("title-ja", one.titleJa);
    heart.setAttribute("href", `#${one.id}`);
    heart.setAttribute("store-key", STORE);
    item.append(name, heart);
    return item;
  }));
}

document.getElementById("panel").kindLabels = KINDS;
new globalThis.MutationObserver(show).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
show();
