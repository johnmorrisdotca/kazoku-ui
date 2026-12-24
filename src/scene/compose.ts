// Shared host code: one scene, camera and clock for layers from many packages, drawn on the shared renderer's single WebGL context.
// The renderer builds a scene from an `Item3D` when a view goes live; this creates that item from layers. Each frame it advances the clock, finds the focused body (the floating origin), sends every layer
// the same frame, then draws in passes: the sky at infinity, the far slice of bodies, the near slice (see `planSlices`). Nothing here imports three.js: the page passes its own copy.
import { pixelRatioFor } from "../renderer/pixels.ts";
import type { GLRenderer, Item3D, Scene3D } from "../renderer/renderer.ts";
import type { FamilyClock } from "../clock/clock.ts";
import { fitDistanceKm, lengthKm, lowPrecisionSun, orbitOffsetKm, planSlices, subKm, type DepthSlice } from "./frame.ts";
import type { CameraLike, Credit, Object3DLike, SceneBody, SceneFrame, SceneLayer, SceneLike, SceneThree, Vec3Km } from "./types.ts";

/** Where the camera is: orbiting the centre of the focused body. */
export interface SceneCameraState {
  /** The id of the focused body; the scene's origin is at its centre. */
  focus: string;
  /** Distance from the body's centre to the camera, in kilometres. */
  distanceKm: number;
  /** Degrees round the north axis. */
  yaw: number;
  /** Degrees above the equator. */
  tilt: number;
  /** The vertical field of view, in degrees. */
  fovDeg: number;
}

/** The view settings from the view controls (or a test): `yaw`, `tilt` and `zoom`, as `<kazoku-view-controls>` reports them. */
export interface SceneLook {
  /** Degrees the body is turned about its north axis, as in the view controls: a drag to the right turns the near face right, so the camera moves the opposite way. */
  yaw?: number;
  tilt?: number;
  /** 1 fits the focused body in the view; 2 is twice as close. */
  zoom?: number;
}

/** The camera of a composed scene, kept outside the built scene, so it survives rebuilds (for a still, or a view that loses and regains the renderer). */
export interface SceneCamera {
  /** A copy of the camera's state. */
  readonly state: Readonly<SceneCameraState>;
  /** Changes any part of it and redraws the bound view, if something changed. */
  set(change: Partial<SceneCameraState>): void;
  /** Focuses another body: the origin moves to it, the camera moves to the distance that fits it (unless `change` sets one), and the clock takes its opening speed if the user has not set a speed. */
  focusOn(id: string, change?: Partial<Omit<SceneCameraState, "focus">>): void;
  /** Sets rotation, tilt and zoom from the view controls' state (`event.detail` of `kazoku-viewchange`). Zoom 1 fits the focused body in the view; the camera never goes inside it. */
  look(look: SceneLook): void;
  /** The distance at which the body fills the view (the focused body's by default), in kilometres. */
  fitKm(id?: string): number;
  /** Listens for camera changes. Returns a function that stops listening. */
  onChange(listener: (state: Readonly<SceneCameraState>) => void): () => void;
}

/** The options for `composeScene`. */
export interface ComposeOptions {
  /** The layers, in the order they are added: each package's `create…Layer`. */
  layers: readonly SceneLayer[];
  /** The shared clock that gives every layer its time. */
  clock: FamilyClock;
  /** The initially focused body (default: the first body of the first layer). */
  focus?: string;
  /** The initial camera (default: the distance that fits the focused body, yaw 0, tilt 15, a 40 degree field of view). */
  camera?: Partial<Omit<SceneCameraState, "focus">>;
  /** The Sun's position at a time, in the SPX frame, in kilometres, such as wakusei-planets' `frameAt` times the astronomical unit. Defaults to `lowPrecisionSun`. */
  sun?: (ms: number) => Vec3Km;
  /** Kilometres per scene unit: a number, or a function of the focused body. The default is its radius, so the focused body has a radius of one unit and the camera is a few units away. */
  unitKm?: number | ((focus: SceneBody) => number);
  /** See `planSlices` (1000). */
  ratio?: number;
  /** See `planSlices` (0.00001 km). */
  minNearKm?: number;
  /** The cache key for the still. */
  key?: string;
}

/** The composed scene's counters, for tests or display. */
export interface SceneStats {
  /** Frames computed and sent to the layers. */
  frames: number;
  /** Passes drawn: the sky, then each slice. */
  passes: number;
  /** The depth slices of the last frame, far first. */
  slices: readonly DepthSlice[];
}

/** An item for the shared renderer, with the camera, clock and layers a page controls it with. */
export interface ComposedScene extends Item3D {
  readonly clock: FamilyClock;
  readonly layers: readonly SceneLayer[];
  /** The bodies of all layers. */
  readonly bodies: readonly SceneBody[];
  readonly camera: SceneCamera;
  /** The last frame sent to the layers, if any. */
  readonly frame: SceneFrame | undefined;
  readonly stats: SceneStats;
  /** Redraws when the clock is set, played, paused or changes speed, and when the camera moves. Pass the renderer's `View`. Returns a function that unbinds. */
  bind(view: { invalidate(): void }): () => void;
  /** The layers' credits, without duplicates. */
  credits(): readonly Credit[];
  /** Disposes every layer. The renderer disposes the scenes it built; call this once to dispose the layers. */
  dispose(): void;
}

const DEFAULT_FOV = 40;
const DEFAULT_TILT = 15;

/**
 * Combines layers from many packages into one scene with one camera and clock, on the shared renderer's single WebGL context (one per page, not one per package).
 * Give the result to `renderer.view(host, scene)`, call `scene.bind(view)` so the view draws when the clock or the camera changes, and drive the camera from the view controls with `scene.camera.look(state)`.
 *
 * - **One frame.** Each frame the clock advances once and every layer receives the same `ms`, the same `focusKm` (the floating origin, float64) and the same `unitKm`.
 * - **True scale only.** A body too small to see is not enlarged; its layer draws a marker a few pixels across (`frame.camera.heightPx` says how big a pixel is).
 * - **Two depth slices.** The sky (`layer.sky`) is drawn first with no depth; the far bodies next; the depth buffer is cleared; the near bodies last (`planSlices`). This needs the renderer's `clearDepth` and
 *   `autoClear`; on a renderer without them the scene is drawn in one pass over the whole range.
 * - **Idle when paused.** The scene requests another draw only while the clock runs or a layer is still moving, so with a paused clock no frames are requested (the renderer's limit of 30 a second applies).
 *
 * @param three - The page's own `three` module (the `Scene` and the `PerspectiveCamera` are used).
 * @param options - The layers, the clock and the starting state.
 * @returns The item for the renderer, with the camera, the clock and the layers.
 * @example
 * const three = await import("three");
 * const clock = createFamilyClock();
 * const scene = composeScene(three, { layers: [starLayer, earthLayer, planetsLayer], clock, focus: "earth" });
 * const view = renderer.view(host, scene);
 * scene.bind(view);
 * await view.focus();
 * scene.camera.focusOn("moon");            // the origin moves to the Moon; the clock takes the Moon's speed unless the user chose one
 * controls.addEventListener("kazoku-viewchange", (event) => scene.camera.look(event.detail));
 */
export function composeScene(three: SceneThree, options: ComposeOptions): ComposedScene {
  const { layers, clock } = options;
  const bodies = layers.flatMap((layer) => [...layer.bodies]);
  if (bodies.length === 0) throw new Error("composeScene needs at least one body");
  const byId = new Map<string, SceneBody>();
  for (const body of bodies) {
    if (byId.has(body.id)) throw new Error(`two bodies have the id "${body.id}"`);
    byId.set(body.id, body);
  }
  const sun = options.sun ?? lowPrecisionSun;
  const skies = layers.flatMap((layer) => (layer.sky === undefined ? [] : [layer.sky]));
  const bodyOf = (id: string): SceneBody => {
    const body = byId.get(id);
    if (body === undefined) throw new Error(`no body has the id "${id}"`);
    return body;
  };
  const unitFor = (body: SceneBody): number => {
    const unit = typeof options.unitKm === "function" ? options.unitKm(body) : (options.unitKm ?? body.radiusKm);
    return Number.isFinite(unit) && unit > 0 ? unit : 1;
  };

  // --- the camera, kept outside the built scene ----------------------------------------------------------------------------------------------------
  const first = options.focus ?? bodies[0]?.id ?? "";
  const fovDeg = options.camera?.fovDeg ?? DEFAULT_FOV;
  const state: SceneCameraState = { focus: first, distanceKm: options.camera?.distanceKm ?? fitDistanceKm(bodyOf(first).radiusKm, fovDeg), yaw: options.camera?.yaw ?? 0, tilt: options.camera?.tilt ?? DEFAULT_TILT, fovDeg };
  const cameraListeners = new Set<(state: Readonly<SceneCameraState>) => void>();
  const copy = (): Readonly<SceneCameraState> => ({ ...state });
  const fit = (id: string = state.focus): number => fitDistanceKm(bodyOf(id).radiusKm, state.fovDeg);
  const changed = (): void => {
    for (const listener of [...cameraListeners]) listener(copy());
  };
  const camera: SceneCamera = {
    get state() {
      return copy();
    },
    set(change) {
      if (change.focus !== undefined) bodyOf(change.focus);
      const before = JSON.stringify(state);
      if (change.focus !== undefined) state.focus = change.focus;
      if (change.distanceKm !== undefined && Number.isFinite(change.distanceKm) && change.distanceKm > 0) state.distanceKm = change.distanceKm;
      if (change.yaw !== undefined && Number.isFinite(change.yaw)) state.yaw = change.yaw;
      if (change.tilt !== undefined && Number.isFinite(change.tilt)) state.tilt = Math.max(-89, Math.min(89, change.tilt));
      if (change.fovDeg !== undefined && Number.isFinite(change.fovDeg) && change.fovDeg > 0 && change.fovDeg < 150) state.fovDeg = change.fovDeg;
      state.distanceKm = Math.max(state.distanceKm, bodyOf(state.focus).radiusKm * 1.0001);
      if (JSON.stringify(state) !== before) changed();
    },
    focusOn(id, change = {}) {
      const body = bodyOf(id);
      camera.set({ distanceKm: fitDistanceKm(body.radiusKm, change.fovDeg ?? state.fovDeg), ...change, focus: id });
      clock.openAt(body.openingSpeed);
    },
    look(look) {
      const zoom = look.zoom !== undefined && Number.isFinite(look.zoom) && look.zoom > 0 ? look.zoom : 1;
      camera.set({ distanceKm: fit() / zoom, ...(look.yaw === undefined ? {} : { yaw: -look.yaw }), ...(look.tilt === undefined ? {} : { tilt: look.tilt }) });
    },
    fitKm: fit,
    onChange(listener) {
      cameraListeners.add(listener);
      return () => {
        cameraListeners.delete(listener);
      };
    },
  };
  clock.openAt(bodyOf(first).openingSpeed);

  const stats: { frames: number; passes: number; slices: readonly DepthSlice[] } = { frames: 0, passes: 0, slices: [] };
  let lastFrame: SceneFrame | undefined;
  const bindings = new Set<() => void>();
  let hearClock: (() => void) | undefined;

  const item: ComposedScene = {
    key: options.key ?? `scene:${layers.map((layer) => layer.id).join("+")}`,
    clock,
    layers,
    bodies,
    camera,
    get frame() {
      return lastFrame;
    },
    get stats() {
      return { ...stats };
    },
    build({ width, height }): Scene3D {
      const scene = new three.Scene();
      const sky = new three.Scene();
      const eye = new three.PerspectiveCamera(state.fovDeg, width / height, 0.001, 1000);
      const skyEye = new three.PerspectiveCamera(state.fovDeg, width / height, 1, 1000);
      let size = { width, height };
      let fresh = false;
      const attach = (): void => {
        for (const body of bodies) if (body.root.parent !== scene) scene.add(body.root);
        for (const object of skies) if (object.parent !== sky) sky.add(object);
      };

      /** One frame: advance the clock, find the origin, send every layer the same frame, aim the cameras and plan the slices. Returns true while a layer is still moving. */
      const compute = (): boolean => {
        const ms = clock.advance();
        const focus = bodyOf(state.focus);
        const positions = new Map<string, Vec3Km>();
        for (const body of bodies) positions.set(body.id, body.placeKm(ms));
        const focusKm = positions.get(focus.id) as Vec3Km;
        const unitKm = unitFor(focus);
        const offset = orbitOffsetKm(state.distanceKm, state.yaw, state.tilt);
        const positionKm: Vec3Km = [focusKm[0] + offset[0], focusKm[1] + offset[1], focusKm[2] + offset[2]];
        const pixelRatio = pixelRatioFor(size.width, size.height, globalThis.devicePixelRatio || 1);
        const frame: SceneFrame = { ms, focusKm, unitKm, sunKm: sun(ms), positionsKm: positions, camera: { positionKm, fovDeg: state.fovDeg, heightPx: Math.round(size.height * pixelRatio) }, pixelRatio };
        let moving = false;
        for (const layer of layers) if (layer.update(frame)) moving = true;
        eye.fov = state.fovDeg;
        eye.aspect = size.width / size.height;
        eye.position.set(offset[0] / unitKm, offset[1] / unitKm, offset[2] / unitKm);
        eye.up.set(0, 1, 0);
        eye.lookAt(0, 0, 0);
        skyEye.fov = state.fovDeg;
        skyEye.aspect = eye.aspect;
        skyEye.quaternion.copy(eye.quaternion);
        skyEye.updateProjectionMatrix();
        stats.slices = planSlices(
          bodies.map((body) => ({ id: body.id, distanceKm: lengthKm(subKm(positions.get(body.id) as Vec3Km, positionKm)), radiusKm: body.radiusKm })),
          { ...(options.ratio === undefined ? {} : { ratio: options.ratio }), ...(options.minNearKm === undefined ? {} : { minNearKm: options.minNearKm }) },
        );
        stats.frames += 1;
        lastFrame = frame;
        return moving;
      };

      const render = (gl: GLRenderer): void => {
        if (!fresh) compute();
        fresh = false;
        attach();
        const unitKm = lastFrame?.unitKm ?? 1;
        const was = bodies.map((body) => body.root.visible);
        const autoClear = gl.autoClear;
        let first = true;
        const pass = (target: SceneLike, view: CameraLike): void => {
          gl.autoClear = first;
          if (!first) gl.clearDepth?.();
          gl.render(target, view);
          first = false;
          stats.passes += 1;
        };
        try {
          if (skies.length > 0) pass(sky, skyEye);
          // Without `clearDepth`, separate passes are not possible: draw everything once over the whole range.
          const slices: readonly DepthSlice[] = typeof gl.clearDepth === "function" || stats.slices.length < 2 ? stats.slices : [{ ids: bodies.map((body) => body.id), nearKm: Math.min(...stats.slices.map((s) => s.nearKm)), farKm: Math.max(...stats.slices.map((s) => s.farKm)) }];
          for (const slice of slices) {
            const ids = new Set(slice.ids);
            bodies.forEach((body, i) => {
              body.root.visible = (was[i] as boolean) && ids.has(body.id);
            });
            eye.near = slice.nearKm / unitKm;
            eye.far = slice.farKm / unitKm;
            eye.updateProjectionMatrix();
            pass(scene, eye);
          }
        } finally {
          bodies.forEach((body, i) => {
            body.root.visible = was[i] as boolean;
          });
          gl.autoClear = autoClear ?? true;
        }
      };

      attach();
      return {
        scene,
        camera: eye,
        update() {
          const moving = compute();
          fresh = true;
          return clock.running || moving;
        },
        resize(w, h) {
          size = { width: Math.max(1, w), height: Math.max(1, h) };
          eye.aspect = size.width / size.height;
          skyEye.aspect = eye.aspect;
          eye.updateProjectionMatrix();
          skyEye.updateProjectionMatrix();
          fresh = false;
        },
        render,
        dispose() {
          for (const body of bodies) if (body.root.parent === scene) scene.remove(body.root);
          for (const object of skies) if (object.parent === sky) sky.remove(object as Object3DLike);
        },
      };
    },
    bind(view) {
      const draw = (): void => view.invalidate();
      bindings.add(draw);
      const stopCamera = camera.onChange(draw);
      hearClock ??= clock.onChange((change) => {
        if (change.reason === "tick") return;
        for (const redraw of [...bindings]) redraw();
      });
      return () => {
        bindings.delete(draw);
        stopCamera();
        if (bindings.size === 0) {
          hearClock?.();
          hearClock = undefined;
        }
      };
    },
    credits() {
      const seen = new Set<string>();
      const out: Credit[] = [];
      for (const layer of layers)
        for (const credit of layer.credits()) {
          if (seen.has(credit.text)) continue;
          seen.add(credit.text);
          out.push(credit);
        }
      return out;
    },
    dispose() {
      hearClock?.();
      hearClock = undefined;
      bindings.clear();
      for (const layer of layers) layer.dispose();
    },
  };
  return item;
}
