import "@johnmorrisdotca/kazoku-ui/view-controls/define";
import type { ViewChangeDetail, ViewControlsElement } from "@johnmorrisdotca/kazoku-ui/view-controls/element";

const app = document.getElementById("app");
if (!app) throw new Error("Missing app");
app.innerHTML = `
  <div id="scene" tabindex="0" style="height: 200px">Your scene</div>
  <kazoku-view-controls for="scene"></kazoku-view-controls>
`;
const scene = document.getElementById("scene");
const bar = app.querySelector<ViewControlsElement>("kazoku-view-controls");
if (!scene || !bar) throw new Error("Missing view or controls");
bar.addEventListener("kazoku-viewchange", (event) => {
  const { yaw } = (event as CustomEvent<ViewChangeDetail>).detail;
  scene.style.transform = `rotateY(${yaw}deg)`;
});
