// The interface between a host, which owns the scene, camera and clock, and the packages, which each own a layer. three.js belongs to the page: these are the
// parts of three's objects that layers and the host share, so nothing here imports it and any compatible version works.

/** A position or offset in the SPX frame, in kilometres, as float64 numbers (never float32 scene units): J2000 equatorial, x to the vernal equinox, y to the celestial north pole, z = minus the equatorial y. */
export type Vec3Km = readonly [number, number, number];

/** The parts of a three `Object3D` the host uses. */
export interface Object3DLike {
  visible: boolean;
  parent: unknown;
  position: { set(x: number, y: number, z: number): unknown };
  scale: { setScalar(scale: number): unknown };
}

/** The parts of a three `Scene` the host uses. */
export interface SceneLike {
  add(object: Object3DLike): unknown;
  remove(object: Object3DLike): unknown;
}

/** The parts of a three `PerspectiveCamera` the host uses. */
export interface CameraLike {
  fov: number;
  aspect: number;
  near: number;
  far: number;
  position: { set(x: number, y: number, z: number): unknown };
  up: { set(x: number, y: number, z: number): unknown };
  quaternion: { copy(other: unknown): unknown };
  lookAt(x: number, y: number, z: number): void;
  updateProjectionMatrix(): void;
}

/** The parts of the `three` module the host uses. */
export interface SceneThree {
  Scene: new () => SceneLike;
  PerspectiveCamera: new (fov: number, aspect: number, near: number, far: number) => CameraLike;
}

/** One entry for the page's credits: data or work the layer uses. */
export interface Credit {
  /** The credit, in English. */
  text: string;
  /** The same in Japanese, when there is one. */
  textJa?: string;
  /** Where to read more. */
  href?: string;
}

/** One body a layer draws: a star, a planet, a rocket. */
export interface SceneBody {
  /** The body's id, chosen by the layer and unique on the page (`"earth"`, `"moon"`, `"mars"`). */
  readonly id: string;
  /** The body's root object, in its own axes (+y is the north pole), containing everything of the body, including lights. The layer positions and rotates it in `update`; the host adds it to the scene and toggles `visible` for each depth slice. */
  readonly root: Object3DLike;
  /** The body's bounding radius in kilometres, atmosphere included: used to find the nearest surface and plan depth slices. */
  readonly radiusKm: number;
  /** The speed, in game seconds per real second, at which this body's motion becomes visible. The clock uses it while this body is focused, until the user sets a speed. */
  readonly openingSpeed: number;
  /** The position of the body's centre at `ms` (milliseconds since 1970), in the SPX frame, in kilometres. Must be pure; the host calls it once a frame. */
  placeKm(ms: number): Vec3Km;
}

/** The data the host passes to every layer each frame. */
export interface SceneFrame {
  /** The clock's time, in milliseconds since 1970, the same for every layer in a draw. */
  ms: number;
  /** The position of the scene's origin, in kilometres: the focused body's centre. Layers set `position = (place - focusKm) / unitKm`. */
  focusKm: Vec3Km;
  /** Kilometres per scene unit this frame. A layer sets `scale` to a size in kilometres divided by this. */
  unitKm: number;
  /** The Sun's position in kilometres, for lighting. */
  sunKm: Vec3Km;
  /** The position of every body's centre at `ms`, by id (from one `placeKm` call each). */
  positionsKm: ReadonlyMap<string, Vec3Km>;
  /** The camera. `heightPx` is the view's height in device pixels, for a marker a few pixels across. */
  camera: { positionKm: Vec3Km; fovDeg: number; heightPx: number };
  pixelRatio: number;
}

/** What a package provides to a host: its bodies, an optional sky and a per-frame update. */
export interface SceneLayer {
  readonly id: string;
  readonly bodies: readonly SceneBody[];
  /** The sky (stars), drawn first with no depth: points `SKY_RADIUS` scene units from the origin. The host draws it with a camera at the origin that rotates with the view but never moves. */
  readonly sky?: Object3DLike;
  /** Positions and rotates the bodies for this frame. Return true while something is moving independently of the clock (a clock-driven layer returns false, since the host redraws while the clock runs). */
  update(frame: SceneFrame): boolean;
  /** The layer's credits. */
  credits(): readonly Credit[];
  dispose(): void;
}
