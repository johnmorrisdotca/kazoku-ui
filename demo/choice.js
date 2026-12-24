// The choice buttons three ways: a pictured 2D or 3D view choice, five options that wrap on a phone, and a <select> swapped for buttons. Each tells the page its value in a `kazoku-choicechange` event.
import "./dist/language-picker/define.js";
import "./dist/theme-switch/define.js";
import "./dist/choice-buttons/define.js";
import { choiceFromSelect } from "./dist/choice-buttons/index.js";

const $ = (id) => document.getElementById(id);
const stroke = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"';
const ICONS = {
  "2d": `<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2" ${stroke}/></svg>`,
  "3d": `<svg viewBox="0 0 24 24"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5" ${stroke}/></svg>`,
};
const SAY = {
  en: { title: "choice buttons", back: "Speed buttons", menu: "Settings menu", intro: "Use buttons, not a drop-down, for a choice of two or three, such as a 2D or 3D view. Press one, or use the arrow keys, Home and End; it stays selected and is stored in the address.", view: "A view: 2D or 3D, with pictures", units: "Five options, wrapping on a phone", select: "A select, replaced with buttons", whenLabel: "Era", pick: "Choose…", showing: "Showing", unit: "Units", era: "Era (the select's value)" },
  ja: { title: "選択ボタン", back: "速さのボタン", menu: "設定メニュー", intro: "2つか3つから選ぶもの（2Dと3Dの表示の切り替えなど）は、ドロップダウンではなくボタンにします。矢印キー、Home、Endで動かすか、押して選びます。選んだ状態は残り、アドレスにも入ります。", view: "表示：絵つきの2Dと3D", units: "5つの選択肢（スマートフォンでは折り返し）", select: "selectをボタンに置き換え", whenLabel: "時代", pick: "選んでください…", showing: "選択中", unit: "単位", era: "時代（selectの値）" },
};
const say = (key) => SAY[document.documentElement.lang === "ja" ? "ja" : "en"][key];

$("view").icons = ICONS;
const era = choiceFromSelect($("when"), { address: true, layout: "row" });
era.dataset.testid = "when-buttons";

function show() {
  $("view-out").textContent = `${say("showing")}: ${$("view").value}`;
  $("units-out").textContent = `${say("unit")}: ${$("units").value}`;
  $("when-out").textContent = `${say("era")}: ${$("when").value}`;
}
function words() {
  for (const el of document.querySelectorAll("[data-say]")) el.textContent = say(el.dataset.say);
  $("view").setAttribute("label", document.documentElement.lang === "ja" ? "表示" : "View");
  $("units").setAttribute("label", say("unit"));
  era.setAttribute("label", say("whenLabel"));
  show();
}
for (const id of ["view", "units"]) $(id).addEventListener("kazoku-choicechange", show);
era.addEventListener("kazoku-choicechange", show);
new globalThis.MutationObserver(words).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
words();
