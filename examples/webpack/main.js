import "@johnmorrisdotca/kazoku-ui/view-controls/define";

const app = document.getElementById("app");
app.innerHTML = `
  <div id="scene" tabindex="0" style="height: 200px">Your scene</div>
  <kazoku-view-controls for="scene"></kazoku-view-controls>
`;
const scene = document.getElementById("scene");
app.querySelector("kazoku-view-controls").addEventListener("kazoku-viewchange", (event) => {
  scene.style.transform = `rotateY(${event.detail.yaw}deg)`;
});
