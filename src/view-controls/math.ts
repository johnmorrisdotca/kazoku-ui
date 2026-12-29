// The view's math: pure functions with no DOM or clock, used by the controller and the tests.

export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

/** The values a gesture or a control changes. `panX` and `panY` are CSS pixels from the centre of the view. */
export interface Camera {
  yaw: number;
  tilt: number;
  /** Degrees about the view's forward axis. 0 when omitted. */
  roll?: number;
  zoom: number;
  panX: number;
  panY: number;
}

export interface Limits {
  tiltMax: number;
  /** The largest roll, in degrees either way. 180 (the default) allows a full turn. */
  rollMax: number;
  zoomMin: number;
  zoomMax: number;
}

/** The default limits. Zooming does not draw more pixels (the canvas size is fixed), so the zoom range is wide: 0.1 to 50 times Fit. A package passes its own `zoomMax` where its detail runs out. */
export const DEFAULT_LIMITS: Limits = { tiltMax: 30, rollMax: 180, zoomMin: 0.1, zoomMax: 50 };

/**
 * Reads the limits from an element's attributes `tilt-max`, `roll-max`, `zoom-min` and `zoom-max`, falling back to `base` for any that is missing or not a positive number. `zoomMin` is at most 1,
 * and `zoomMax` is at least `zoomMin`.
 */
export function readLimits(get: (name: string) => string | null | undefined, base: Limits = DEFAULT_LIMITS): Limits {
  const read = (name: string, fallback: number): number => {
    const value = Number(get(name));
    return Number.isFinite(value) && value > 0 ? value : fallback;
  };
  const zoomMin = Math.min(1, read("zoom-min", base.zoomMin));
  return { tiltMax: read("tilt-max", base.tiltMax), rollMax: read("roll-max", base.rollMax), zoomMin, zoomMax: Math.max(zoomMin, read("zoom-max", base.zoomMax)) };
}

/** Degrees of turn for a drag across the view's whole width (half a turn), and of tilt across its whole height. */
export const TURN_ACROSS = 180;
export const TILT_ACROSS = 60;
/** The pan pad moves the view by this fraction of the view's size. */
export const PAN_STEP = 0.25;
/** A zoom button multiplies the zoom by this. */
export const ZOOM_STEP = 1.4;
/** At or below this zoom the view counts as not zoomed (the pan pad is hidden and the page may scroll). */
export const ZOOMED = 1.05;

export const clamp = (value: number, low: number, high: number): number => Math.min(high, Math.max(low, value));

/** Wraps an angle to [-180, 180). */
export const wrapYaw = (angle: number): number => ((((angle + 180) % 360) + 360) % 360) - 180;

/** Zooms to `next` (clamped to the limits), keeping the point `at` (pixels from the view's centre) fixed. At Fit or below the view is centred again, unless it may move at any zoom (`free`). */
export function zoomAbout(camera: Camera, next: number, at: Point, limits: Limits = DEFAULT_LIMITS, free = false): Camera {
  const zoom = clamp(next, limits.zoomMin, limits.zoomMax);
  const k = zoom / camera.zoom;
  const atOne = zoom <= 1 && !free;
  return { ...camera, zoom, panX: atOne ? 0 : at.x - (at.x - camera.panX) * k, panY: atOne ? 0 : at.y - (at.y - camera.panY) * k };
}

/**
 * Limits the pan so the object cannot be dragged out of sight.
 * By default the object is the picture, which fills the view at Fit. At zoom z it may move (z - 1) / 2 of the view's size either way, so it still covers the view.
 * If the object is smaller than the view, pass `object` (its size at Fit in CSS pixels). Once zoomed in, it may move until only a quarter of it is still in view, whatever the view's size.
 * To allow movement at any zoom (for a 3D space whose zoom is far below 1), pass `free`, a fraction of the view's size. The view may then move that fraction of its width and height either way at every zoom, and never less than the limits above.
 */
export function clampPan(camera: Camera, size: Size | undefined, object?: Size, free?: number): Camera {
  const loose = free !== undefined && free > 0 && Number.isFinite(free);
  if (camera.zoom <= 1 && !loose) return { ...camera, panX: 0, panY: 0 };
  if (size === undefined) return camera;
  const zoomed = camera.zoom > 1;
  const roomX = Math.max(zoomed ? (object === undefined ? (size.width * (camera.zoom - 1)) / 2 : size.width / 2 + (object.width * camera.zoom) / 4) : 0, loose ? size.width * free : 0);
  const roomY = Math.max(zoomed ? (object === undefined ? (size.height * (camera.zoom - 1)) / 2 : size.height / 2 + (object.height * camera.zoom) / 4) : 0, loose ? size.height * free : 0);
  return { ...camera, panX: clamp(camera.panX, -roomX, roomX), panY: clamp(camera.panY, -roomY, roomY) };
}

/** The state at the start of a pinch: the distance between the fingers, their midpoint, the camera, and the fingers' angle if a twist should roll. */
export interface PinchStart {
  distance: number;
  middle: Point;
  camera: Camera;
  /** The angle between the fingers (`atan2`), in radians. When omitted, a twist does not roll. */
  angle?: number;
}

/** The camera for two fingers now at `a` and `b`. The change in their distance zooms about where the pinch began, their midpoint drags the view, and a twist rolls it about the view axis. `centre` is the view's centre in client pixels. With `free`, the view may move at any zoom, so dragging works when zoomed out too. */
export function pinchTo(start: PinchStart, a: Point, b: Point, centre: Point, limits: Limits = DEFAULT_LIMITS, free = false): Camera {
  const distance = Math.hypot(a.x - b.x, a.y - b.y) || 1;
  const middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const zoomed = zoomAbout(start.camera, start.camera.zoom * (distance / start.distance), { x: start.middle.x - centre.x, y: start.middle.y - centre.y }, limits, free);
  const placed = zoomed.zoom <= 1 && !free ? zoomed : { ...zoomed, panX: zoomed.panX + (middle.x - start.middle.x), panY: zoomed.panY + (middle.y - start.middle.y) };
  if (start.angle === undefined) return placed;
  let turned = Math.atan2(b.y - a.y, b.x - a.x) - start.angle;
  if (turned > Math.PI) turned -= 2 * Math.PI;
  if (turned < -Math.PI) turned += 2 * Math.PI;
  return { ...placed, roll: wrapYaw((start.camera.roll ?? 0) + (turned * 180) / Math.PI) };
}

/** Degrees of turn per pixel of drag for an object with an on-screen radius of `radius` pixels. A point at the centre of a sphere's face then moves one pixel, so it stays under the pointer. */
export const degreesPerPixel = (radius: number): number => (180 / Math.PI) / radius;

/**
 * The camera after a one-pointer turning drag of `dx` and `dy` pixels in a view of `size`. The tilt changes only if `tips` is true (a finger drag normally leaves vertical movement to page scrolling). A `step` above 0 rounds the tilt to a multiple of it.
 * A `grabRadius` above 0 is the on-screen radius, in pixels, of a globe or other turnable object. Both axes then turn so that a point at the centre of its face follows the drag (`degreesPerPixel`), instead of turning a fixed angle across the view.
 */
export function dragTurn(start: Camera, dx: number, dy: number, size: Size, tips: boolean, limits: Limits = DEFAULT_LIMITS, step = 0, grabRadius = 0): Pick<Camera, "yaw" | "tilt"> {
  const exact = grabRadius > 0 && Number.isFinite(grabRadius) ? degreesPerPixel(grabRadius) : 0;
  const yaw = wrapYaw(start.yaw + (exact > 0 ? dx * exact : (dx / (size.width || 360)) * TURN_ACROSS));
  const raw = start.tilt - (exact > 0 ? dy * exact : (dy / (size.height || 360)) * TILT_ACROSS);
  const tilt = tips ? clamp(step > 0 ? Math.round(raw / step) * step : raw, -limits.tiltMax, limits.tiltMax) : start.tilt;
  return { yaw, tilt };
}

/**
 * A sideways drag that rolls about the view axis. Positive `dx` rolls clockwise, so the surface above the middle moves with the pointer.
 * The degrees per pixel are the same as a turn (`dragTurn`).
 */
export function dragRoll(start: Camera, dx: number, size: Size, grabRadius = 0): number {
  const exact = grabRadius > 0 && Number.isFinite(grabRadius) ? degreesPerPixel(grabRadius) : 0;
  const turned = exact > 0 ? dx * exact : (dx / (size.width || 360)) * TURN_ACROSS;
  return wrapYaw((start.roll ?? 0) + turned);
}

/** The camera `fraction` of the way (0 to 1) from `from` to `to`, eased out: fast at first, slow at the end. */
export function between(from: Camera, to: Camera, fraction: number): Camera {
  const t = 1 - (1 - clamp(fraction, 0, 1)) ** 3;
  const mix = (a: number, b: number): number => a + (b - a) * t;
  return { yaw: mix(from.yaw, to.yaw), tilt: mix(from.tilt, to.tilt), roll: mix(from.roll ?? 0, to.roll ?? 0), zoom: mix(from.zoom, to.zoom), panX: mix(from.panX, to.panX), panY: mix(from.panY, to.panY) };
}

/**
 * The zoom factor for a wheel event. Scrolling up (a negative `deltaY`) zooms in. `deltaMode` 1 is lines and 2 is pages. `kind` `"pinch"` (the default) is a
 * trackpad's pinch, which arrives as Ctrl and the wheel in small steps. `"wheel"` is Alt and a mouse wheel, whose steps are larger
 * (about 100 pixels a notch), so one notch zooms about 1.2 times, close to the + key, and one such event never zooms more than 2 times either way.
 */
export const wheelZoomFactor = (deltaY: number, deltaMode: number, kind: "pinch" | "wheel" = "pinch"): number => {
  const pixels = deltaMode === 1 ? deltaY * (kind === "pinch" ? 5 : 33) : deltaMode === 2 ? deltaY * 800 : deltaY;
  return kind === "pinch" ? Math.exp(-pixels * 0.01) : clamp(Math.exp(-pixels * 0.002), 0.5, 2);
};

/** Wheel steps closer together than this, in milliseconds, belong to one turn of the wheel or one swipe (with its glide). */
export const WHEEL_GESTURE_MS = 300;

/** The distance in pixels for one axis of a wheel or a swipe. A line is 16 pixels and a page is `page` pixels. The sign is the same as the event's. */
export const wheelPanPixels = (delta: number, deltaMode: number, page = 800): number =>
  deltaMode === 1 ? delta * 16 : deltaMode === 2 ? delta * page : delta;

/**
 * What one wheel event should do. With Ctrl, Command or Alt it zooms about the pointer (a trackpad pinch arrives as Ctrl and small steps).
 * A plain wheel moves the view, and Shift with the wheel moves it sideways. A positive delta moves the picture up or to the left, the way a page scrolls.
 */
export function wheelMove(
  event: { deltaX: number; deltaY: number; deltaMode: number; shiftKey?: boolean; ctrlKey?: boolean; metaKey?: boolean; altKey?: boolean },
  page = 800,
): { zoom: boolean; panX: number; panY: number } {
  if (event.ctrlKey || event.metaKey || event.altKey) return { zoom: true, panX: 0, panY: 0 };
  const dx = wheelPanPixels(event.shiftKey ? event.deltaY + event.deltaX : event.deltaX, event.deltaMode, page);
  const dy = event.shiftKey ? 0 : wheelPanPixels(event.deltaY, event.deltaMode, page);
  return { zoom: false, panX: -dx, panY: -dy };
}

/** A rotation. `w` is the real part. The identity is `{ x: 0, y: 0, z: 0, w: 1 }`. */
export interface Quat {
  x: number;
  y: number;
  z: number;
  w: number;
}

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

const DEG = Math.PI / 180;

export const quatIdentity = (): Quat => ({ x: 0, y: 0, z: 0, w: 1 });

/** The sign of a rate, -1 or 1. Zero and anything that is not a number give 1. */
export const rateSign = (value: number): number => (value < 0 ? -1 : 1);

const finite = (value: number): number => (Number.isFinite(value) ? value : 0);

export const normalizeQuat = (q: Quat): Quat => {
  const n = Math.hypot(finite(q.x), finite(q.y), finite(q.z), finite(q.w)) || 1;
  return { x: q.x / n, y: q.y / n, z: q.z / n, w: q.w / n };
};

const axisQuat = (x: number, y: number, z: number, radians: number): Quat => {
  const half = finite(radians) / 2;
  const s = Math.sin(half);
  return { x: x * s, y: y * s, z: z * s, w: Math.cos(half) };
};

const mulQuat = (a: Quat, b: Quat): Quat => ({
  x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
  y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
  z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
  w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
});

/**
 * The quaternion for yaw about Y, then tilt about X, then roll about Z, in degrees. Past a right angle the angles jump, so a tumble that rolls over keeps its quaternion and uses the angles only for the sliders.
 */
export function quatFromEuler(yaw: number, tilt: number, roll: number): Quat {
  const qy = axisQuat(0, 1, 0, finite(yaw) * DEG);
  const qx = axisQuat(1, 0, 0, finite(tilt) * DEG);
  const qz = axisQuat(0, 0, 1, finite(roll) * DEG);
  return normalizeQuat(mulQuat(mulQuat(qy, qx), qz));
}

/** The slider values (yaw, tilt and roll) for a quaternion. Tilt stays within a right angle, but the quaternion itself does not flip. */
export function eulerFromQuat(q: Quat): { yaw: number; tilt: number; roll: number } {
  const { x, y, z, w } = normalizeQuat(q);
  const tilt = Math.asin(clamp(2 * (w * x - y * z), -1, 1)) / DEG;
  const yaw = Math.atan2(2 * (w * y + z * x), 1 - 2 * (x * x + y * y)) / DEG;
  const roll = Math.atan2(2 * (w * z + x * y), 1 - 2 * (x * x + z * z)) / DEG;
  return { yaw: wrapYaw(yaw), tilt, roll: wrapYaw(roll) };
}

/**
 * Turn `q` by `yaw`, `tilt` and `roll` degrees about its own axes (Y, X, then Z). Small steps stay continuous through the poles: the up vector never jumps.
 */
export function spinLocal(q: Quat, yaw: number, tilt: number, roll: number): Quat {
  const turn = mulQuat(mulQuat(axisQuat(0, 1, 0, finite(yaw) * DEG), axisQuat(1, 0, 0, finite(tilt) * DEG)), axisQuat(0, 0, 1, finite(roll) * DEG));
  return normalizeQuat(mulQuat(normalizeQuat(q), turn));
}

/** The view's up axis after `q`. */
export function upVector(q: Quat): Vec3 {
  const { x, y, z, w } = normalizeQuat(q);
  return {
    x: 2 * (x * y - w * z),
    y: 1 - 2 * (x * x + z * z),
    z: 2 * (y * z + w * x),
  };
}

/**
 * A tilt that swings between plus and minus `amplitude` degrees. `phase` is the position in the swing, in radians. It reverses at each end, so a limited tilt never rolls over.
 */
export const pendulumTilt = (phase: number, amplitude: number): number => finite(amplitude) * Math.sin(finite(phase));

export interface TumbleSigns {
  yaw: number;
  tilt: number;
  roll: number;
}

/**
 * Degrees a second for a tumble. The three rates differ, and each drifts on its own incommensurate wave, so the motion does not repeat.
 * `speed` is the size of the angle's rate. Tilt and Roll use it too unless given separate speeds. A sign below 0 reverses that axis.
 */
export function tumbleRates(seconds: number, speed: number, signs: TumbleSigns, speeds?: { tiltSpeed?: number; rollSpeed?: number }): TumbleSigns {
  const t = finite(seconds);
  const base = finite(speed);
  const wave = (hz: number, phase: number): number => 1 + 0.08 * Math.sin(t * hz + phase);
  return {
    yaw: base * rateSign(signs.yaw) * wave(0.17 * Math.PI, 0.4),
    tilt: finite(speeds?.tiltSpeed ?? base) * rateSign(signs.tilt) * 0.61 * wave(0.13 * Math.E, 1.7),
    roll: finite(speeds?.rollSpeed ?? base) * rateSign(signs.roll) * 0.43 * wave(0.11 * Math.SQRT2, 2.5),
  };
}
