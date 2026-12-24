// Save buttons for a canvas, an SVG and an element. The picture each one makes comes back in the `kazoku-save` event, and is shown under them.
import "./dist/language-picker/define.js";
import "./dist/theme-switch/define.js";
import "./dist/save-image/define.js";

const $ = (id) => document.getElementById(id);
const SAY = {
  en: { title: "save as an image", back: "The view controls", address: "Choices stored in the address", intro: "Each set of buttons saves one thing: a canvas, an SVG or part of the page. Only the SVG drawing can be saved as SVG as well as PNG.", canvas: "A canvas", svg: "An SVG", element: "Part of the page", sheetTitle: "Match day", sheetText: "Kazoku Rovers against the Visitors, Saturday at seven.", none: "Nothing saved yet.", saved: "Saved", failed: "Could not save" },
  ja: { title: "画像として保存", back: "表示の操作", address: "アドレスに残す選択", intro: "ボタンを押すと、その絵に見えているものを保存します。キャンバス、SVG、ページの一部です。SVGはSVGのままでも保存できます。", canvas: "キャンバス", svg: "SVG", element: "ページの一部", sheetTitle: "試合の日", sheetText: "カゾク・ローバーズ対ビジターズ、土曜日の7時。", none: "まだ保存していません。", saved: "保存しました", failed: "保存できませんでした" },
};
const say = (key) => SAY[document.documentElement.lang === "ja" ? "ja" : "en"][key];
let last;

function words() {
  for (const el of document.querySelectorAll("[data-say]")) if (el !== $("result") || last === undefined) el.textContent = say(el.dataset.say);
  for (const saver of document.querySelectorAll("kazoku-save-image")) saver.setAttribute("lang", document.documentElement.lang);
}

// A drawing that needs no files: Saturn over a night sky.
function draw() {
  const canvas = $("canvas");
  const ctx = canvas.getContext("2d");
  const sky = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  sky.addColorStop(0, "#0c0f16");
  sky.addColorStop(1, "#2457d6");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#f1f2f6";
  for (const [x, y, r] of [[40, 34, 2], [92, 158, 1.5], [128, 26, 1.5], [284, 40, 2], [322, 150, 2], [250, 178, 1.5]]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // The far half of the rings, the planet, then the near half in front of it.
  const ring = (from, to, colour) => {
    ctx.strokeStyle = colour;
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.ellipse(180, 100, 104, 27, -0.35, from, to);
    ctx.stroke();
  };
  ring(Math.PI, Math.PI * 2, "#a9997b");
  const globe = ctx.createLinearGradient(150, 50, 210, 150);
  globe.addColorStop(0, "#f3e4bb");
  globe.addColorStop(1, "#b99c64");
  ctx.fillStyle = globe;
  ctx.beginPath();
  ctx.arc(180, 100, 56, 0, Math.PI * 2);
  ctx.fill();
  ring(0, Math.PI, "#d9c8a4");
}
draw();

document.addEventListener("kazoku-save", (event) => {
  const { blob, format, width, height, filename } = event.detail;
  if (last !== undefined) window.URL.revokeObjectURL(last);
  last = window.URL.createObjectURL(blob);
  $("preview").src = last;
  $("preview").hidden = false;
  $("result").textContent = `${say("saved")}: ${filename}, ${format.toUpperCase()}, ${width} × ${height}, ${(blob.size / 1024).toFixed(1)} KB`;
  $("result").dataset.format = format;
});
document.addEventListener("kazoku-saveerror", (event) => {
  $("result").textContent = `${say("failed")}: ${event.detail.error.message}`;
  $("result").dataset.format = "error";
});
document.addEventListener("kazoku-languagechange", words);
words();
