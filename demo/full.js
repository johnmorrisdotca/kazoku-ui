// Full screen: <kazoku-full-screen> gives the stage the whole window, and the view draws again at its new size when the button sends the window's resize.
import "./dist/language-picker/define.js";
import "./dist/theme-switch/define.js";
import "./dist/full-screen/define.js";

const $ = (id) => document.getElementById(id);
const SAY = {
  en: { title: "full screen", back: "The view controls", intro: "Press Full screen at the bottom right. The picture and its choices fill the window. The same button, or Escape, goes back. On a phone the page is one column already, so there is no button.", sides: (n) => `${n} sides`, choices: "Choices" },
  ja: { title: "全画面表示", back: "表示の操作", intro: "右下の「全画面表示」を押すと、図と選択肢が画面いっぱいに広がります。同じボタンか Esc キーで元に戻ります。スマホでは、ページがもともと1列なので、ボタンは出ません。", sides: (n) => `${n}角形`, choices: "選択肢" },
};
const language = () => (document.documentElement.lang === "ja" ? "ja" : "en");
const canvas = $("picture");
const ctx = canvas.getContext("2d");
let sides = 6;

function draw() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round($("view").clientWidth * ratio);
  canvas.height = Math.round($("view").clientHeight * ratio);
  const { width, height } = canvas;
  ctx.fillStyle = window.getComputedStyle(document.documentElement).getPropertyValue("--accent") || "#2457d6";
  ctx.beginPath();
  for (let i = 0; i < sides; i += 1) {
    const angle = (i / sides) * Math.PI * 2 - Math.PI / 2;
    ctx.lineTo(width / 2 + Math.cos(angle) * Math.min(width, height) * 0.4, height / 2 + Math.sin(angle) * Math.min(width, height) * 0.4);
  }
  ctx.fill();
  canvas.dataset.drawn = `${width}x${height}`;
}
window.addEventListener("resize", draw);

for (let n = 3; n <= 20; n += 1) {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.sides = n;
  button.addEventListener("click", () => {
    sides = n;
    say();
  });
  $("choices").append(button);
}

function say() {
  const words = SAY[language()];
  for (const el of document.querySelectorAll("[data-say]")) el.textContent = words[el.dataset.say];
  $("choices").setAttribute("aria-label", words.choices);
  for (const button of $("choices").children) {
    button.textContent = words.sides(button.dataset.sides);
    button.setAttribute("aria-pressed", String(Number(button.dataset.sides) === sides));
  }
  draw();
}
$("language").addEventListener("kazoku-languagechange", say);
say();
