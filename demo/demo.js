// The demo draws the Space Shuttle, or Saturn, from the events of <kazoku-view-controls>: a flat picture turned with CSS 3D at first, then the real model (model.js). The controls draw nothing.
import "./dist/language-picker/define.js";
import "./dist/theme-switch/define.js";
import { modelFor } from "./model.js";

const $ = (id) => document.getElementById(id);
const controls = $("controls");
const card = $("card");
const zoomer = $("zoomer");
const which = $("which");
const model = modelFor($("scene"), { onready: () => { which.hidden = false; } });

function apply(s) {
  const fullTurn = controls.controller.limits.tiltMax >= 90;
  model.draw(s, fullTurn);
  if (fullTurn) {
    const { x, y, z, w } = s.orientation;
    const angle = 2 * Math.atan2(Math.hypot(x, y, z), w);
    card.style.transform = `rotate3d(${x}, ${y}, ${z}, ${angle}rad)`;
  } else {
    card.style.transform = `rotateZ(${s.roll ?? 0}deg) rotateX(${s.tilt}deg) rotateY(${s.yaw}deg)`;
  }
  zoomer.style.transform = s.zoom === 1 && s.panX === 0 && s.panY === 0 ? "" : `translate(${s.panX}px, ${s.panY}px) scale(${s.zoom})`;
  $("scene").dataset.grabbing = s.reason === "drag" && !s.final ? "1" : "";
  $("readout").textContent = `yaw ${Math.round(s.yaw)}  tilt ${Math.round(s.tilt)}  roll ${Math.round(s.roll ?? 0)}  zoom ${s.zoom.toFixed(2)}  pan ${Math.round(s.panX)}, ${Math.round(s.panY)}  ${s.turning ? "turning" : "still"}`;
}

controls.addEventListener("kazoku-viewchange", (event) => apply(event.detail));

model.show("shuttle");
which.addEventListener("click", (event) => {
  const name = event.target.closest("[data-model]")?.dataset.model;
  if (!name) return;
  for (const button of which.children) button.setAttribute("aria-pressed", String(button.dataset.model === name));
  // Saturn's rings look the same from every side, so its slider and turn start on Tilt.
  controls.setAttribute("axis", name === "saturn" ? "tilt" : "angle");
  model.show(name);
});

// The view controls follow the page's device colours by themselves; when the reader forces Light or Dark, they are told too. Auto takes the attribute off again.
const themeSwitch = $("theme");
themeSwitch.addEventListener("kazoku-themechange", (event) => {
  if (event.detail.choice === "auto") controls.removeAttribute("theme");
  else controls.setAttribute("theme", event.detail.choice);
});

// Options, off by default, switched on in the address: ?controls=advanced (every control), ?layout=horizontal, vertical or compact (layouts.html shows them side by side), ?anchor=pin (the + and - buttons and keys zoom about the ring), ?key-tilt=wheel, ?stop-turn, ?tilt-step=1.
const options = new URLSearchParams(location.search);
for (const name of ["key-tilt", "stop-turn", "tilt-step", "controls", "layout", "zoom-min", "zoom-max", "tilt-max", "roll-max", "pace-labels"]) if (options.has(name)) controls.setAttribute(name, options.get(name));
const SAY = {
  en: "Drag the Space Shuttle to rotate it at any zoom. Pan with the middle button, Ctrl or Command and a drag, Space and a drag, the wheel or the pan arrows. The controls draw nothing; the page draws from their events.",
  ja: "スペースシャトルは、どの拡大率でもドラッグして回せます。動かすには、マウスの中ボタンのドラッグ、CtrlまたはCommandを押しながらのドラッグ、Spaceキーを押しながらのドラッグ、ホイール、矢印のどれかを使います。操作部は描画しません。描くのはページです。",
};
const intro = document.querySelector('[data-say="intro"]');
$("language").addEventListener("kazoku-languagechange", (event) => {
  const lang = event.detail.lang;
  controls.setAttribute("lang", lang);
  themeSwitch.setAttribute("lang", lang);
  intro.textContent = SAY[lang];
  which.setAttribute("aria-label", lang === "ja" ? "モデル" : "Model");
  which.querySelector('[data-model="shuttle"]').textContent = lang === "ja" ? "シャトル" : "Shuttle";
  which.querySelector('[data-model="saturn"]').textContent = lang === "ja" ? "土星" : "Saturn";
});

// The controls need the limits and speed steps before they read the address.
await import("./dist/view-controls/define.js");
if (options.get("anchor") === "pin") {
  const place = () => {
    const pin = $("pin");
    controls.anchor = { x: pin.offsetLeft + pin.offsetWidth / 2 - $("scene").clientWidth / 2, y: pin.offsetTop + pin.offsetHeight / 2 - $("scene").clientHeight / 2 };
  };
  place();
  window.addEventListener("resize", place);
}
