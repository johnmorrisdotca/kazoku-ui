import { eulerFromQuat, wrapYaw } from "./dist/view-controls/index.js";

// Puts a real 3D model in a demo scene, over the flat picture that is there from the start: the Space Shuttle (Uchusen Rockets) or Saturn (Wakusei Planets).
// The flat picture stays when the model cannot load or the browser has no WebGL, and when `kazoku-demo-model` is `flat` in localStorage (the tests that are not about the model).
const flat = () => {
  try { return localStorage.getItem("kazoku-demo-model") === "flat"; } catch { return false; }
};
const at = new URL("./vendor/models/", import.meta.url).href;
const load = { shuttle: () => import("./vendor/models/shuttle.js"), saturn: () => import("./vendor/models/saturn.js") };

// The models apply yaw first and roll last. Invert the pose and negate its angles to reverse the order.
function modelAngles({ x, y, z, w }) {
  const { yaw, tilt, roll } = eulerFromQuat({ x: -x, y: -y, z: -z, w });
  // At a pole only the combined turn is defined.
  if (Math.abs(tilt) > 89.999999) return { yaw: wrapYaw(2 * Math.atan2(y, w) * 180 / Math.PI), tilt: -tilt, roll: 0 };
  return { yaw: -yaw, tilt: -tilt, roll: -roll };
}

const MAKE = {
  shuttle(scene) {
    const el = document.createElement("uchusen-rocket");
    for (const [name, value] of Object.entries({ rocket: "space-shuttle", look: "painted", spin: "off", assets: at })) el.setAttribute(name, value);
    el.style.width = "100%";
    const size = () => el.style.setProperty("--uchusen-aspect", `${scene.clientWidth} / ${scene.clientHeight}`);
    // The orbiter faces the reader at angle 0.
    // Its own drawing fades into the 3D view for a second and a half, and the flat picture covers that.
    return { el, size, settle: 1600, ready: () => el.state === "3d", draw: (s) => el.drive({ yaw: s.yaw + 180, tilt: s.tilt, roll: s.roll ?? 0, zoom: s.zoom, panX: s.panX, panY: s.panY }) };
  },
  saturn(scene) {
    const el = document.createElement("wakusei-body");
    for (const [name, value] of Object.entries({ body: "saturn", look: "painted", turn: "0", live: "always", controls: "none", "texture-base": at })) el.setAttribute(name, value);
    // A square as wide as the scene, so a close zoom fills it; at 1x the planet still fits the scene's height.
    const side = () => Math.max(scene.clientWidth, scene.clientHeight);
    const size = () => el.style.setProperty("--wakusei-size", `${side()}px`);
    const draw = (s) => {
      // A full turn needs the planet's pole on the vertical axis before yaw.
      if (Boolean(s.fullTurn) !== el.hasAttribute("pitch")) {
        for (const name of ["pitch", "tilt"]) {
          if (s.fullTurn) el.setAttribute(name, "0");
          else el.removeAttribute(name);
        }
      }
      el.setView({ yaw: s.yaw, tilt: s.tilt, roll: s.roll ?? 0, zoom: (s.zoom * Math.min(scene.clientWidth, scene.clientHeight)) / side(), panX: s.panX, panY: s.panY });
    };
    return { el, size, settle: 0, ready: () => el.state === "live", draw };
  },
};

/** Draws a scene's model from the state the view controls report. `show` changes the model; `onready` runs each time one is drawn. */
export function modelFor(scene, { onready } = {}) {
  let made;
  let state = { yaw: 0, tilt: 0, roll: 0, zoom: 1, panX: 0, panY: 0 };
  let wanted;
  const holder = document.createElement("div");
  holder.className = "model";
  holder.setAttribute("aria-hidden", "true");
  holder.inert = true;
  scene.querySelector(".zoomer").after(holder);
  const resize = new ResizeObserver(() => { made?.size(); made?.draw(state); });
  resize.observe(scene);
  const show = async (name) => {
    if (flat()) return;
    wanted = name;
    try { await load[name](); } catch { return; }
    if (wanted !== name) return;
    const next = MAKE[name](scene);
    next.size();
    holder.replaceChildren(next.el);
    made = next;
    next.draw(state);
    // A model off the screen is drawn when it comes on it, however long that takes.
    // Both elements write their state on themselves as data-state; the Shuttle's draw event can come before it, and a still model draws no more.
    const watch = new MutationObserver(() => check());
    const check = () => {
      if (!next.ready()) return;
      watch.disconnect();
      setTimeout(() => {
        if (made !== next) return;
        next.draw(state);
        scene.dataset.model = name;
        onready?.(name);
      }, next.settle);
    };
    watch.observe(next.el, { attributes: true, attributeFilter: ["data-state"] });
    check();
  };
  return { show, draw: (next, fullTurn = false) => {
    state = fullTurn ? { ...next, ...modelAngles(next.orientation), fullTurn } : next;
    made?.draw(state);
  } };
}
