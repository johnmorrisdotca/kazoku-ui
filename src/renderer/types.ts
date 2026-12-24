// The shared renderer's types: the parts of three.js it uses, the scene and item an adapter provides, the options, and the view and renderer. renderer.ts re-exports them.
import type { AssetCache, AssetScope } from "./cache.ts";
import type { FrameClock, Scheduler } from "./scheduler.ts";
import type { Still, StillCache } from "./stills.ts";

/** The parts of three's `WebGLRenderer` that the renderer uses. */
export interface GLRenderer {
  readonly domElement: HTMLCanvasElement;
  setPixelRatio(ratio: number): void;
  setSize(width: number, height: number, updateStyle?: boolean): void;
  render(scene: unknown, camera: unknown): void;
  /** Whether `render` clears the canvas first (three's `autoClear`, true). A scene that draws its own passes (`Scene3D.render`) turns it off after the first pass and then restores it. */
  autoClear?: boolean;
  /** Clears only the depth buffer, so a later pass draws over an earlier one at any depth. */
  clearDepth?(): void;
  dispose(): void;
  forceContextLoss(): void;
}

/** The parts of the `three` module that the renderer uses. The whole module is passed to `build`, so an adapter can use all of it. */
export interface ThreeLike {
  WebGLRenderer: new (...args: never[]) => GLRenderer;
}

/** A scene ready to draw, created by an item's `build`. Everything but `scene` and `camera` is optional. */
export interface Scene3D {
  scene: unknown;
  camera: unknown;
  /**
   * Draws the view yourself, in as many passes as needed (a sky, then far bodies, then near ones, clearing depth between). If omitted, the renderer draws `scene` with `camera` in one pass.
   * Called after `update` for each draw of the live view and for its still. Use `gl.autoClear` and `gl.clearDepth()` between passes, and restore `autoClear`.
   */
  render?(gl: GLRenderer): void;
  /** Called before each draw of a live view. Return true while something is moving, to draw again next frame. */
  update?(dt: number, now: number): boolean | void;
  /** Called when the view's size in CSS pixels changes (set the camera's aspect). */
  resize?(width: number, height: number): void;
  /** Frees what only this scene owns. The cache frees shared assets. */
  dispose?(): void;
}

export interface BuildContext<T extends ThreeLike = ThreeLike> {
  three: T;
  /** Acquire every geometry, material, texture and model here: they are shared by key and released with the view. */
  assets: AssetScope;
  width: number;
  height: number;
}

/** A package's adapter for one kind of item: its scene and framing. */
export interface Item3D<T extends ThreeLike = ThreeLike> {
  /** Identifies the item's appearance, for its still and the cache: items with the same key share one picture. */
  key: string;
  build(context: BuildContext<T>): Scene3D | Promise<Scene3D>;
}

export interface SharedRendererOptions<T extends ThreeLike = ThreeLike> {
  /** `() => import("three")`: loads three once, when a view first goes live or the first still is made. */
  load: () => Promise<T>;
  maxPixels?: number;
  maxSide?: number;
  maxRatio?: number;
  /** Long side of a still, in pixels (320). */
  stillSize?: number;
  /** Maximum decoded bytes of stills (32 MB). */
  stillBytes?: number;
  /** Milliseconds an unused shared asset is kept (1000). */
  lingerMs?: number;
  /** Milliseconds out of sight, in a hidden tab or with no focused view (after `blur()`) before the context is released and views show stills (30000). It is recreated when a view takes focus. */
  releaseMs?: number;
  /** Milliseconds to wait for a lost context before creating a new one (3000). Some browsers never restore it (iOS Safari under memory pressure), which would leave the view black. If creating it fails, the renderer retries after twice as long, up to three attempts, then calls `onContext("unavailable")`. A rebuilt context is reported as `"restored"`. */
  restoreMs?: number;
  antialias?: boolean;
  /** Called when the context is lost or restored, or WebGL is not available. */
  onContext?: (state: "lost" | "restored" | "unavailable") => void;
  clock?: FrameClock;
  document?: Document;
  /** Your own cache or scheduler, for tests or sharing. */
  assets?: AssetCache;
  scheduler?: Scheduler;
}

export interface ViewOptions {
  /** The `<img>` that shows the still. If omitted, one is created inside the host. `null` shows no still. */
  still?: HTMLImageElement | null;
}

export interface View {
  readonly host: HTMLElement;
  readonly item: Item3D;
  /** True while this view has the canvas and a scene. */
  readonly live: boolean;
  /** The scene while live. */
  readonly scene: Scene3D | undefined;
  /** Takes the renderer; the previous view goes back to its still. Resolves to true once this view is live, or false if another view took over or WebGL is not available. */
  focus(): Promise<boolean>;
  /** Releases the renderer, and the view shows its still. With `freeze: true` the still is the current frame, drawn once more and read from the canvas in the same task, so nothing else flashes and no scene is rebuilt. The view shows that frame until it takes focus again. Like any still it may be evicted when pictures exceed `stillBytes`; the view then shows its item's still. */
  blur(options?: { freeze?: boolean }): void;
  /** Draws this view on the next frame. Call it when the camera or scene changes; otherwise nothing is drawn. */
  invalidate(): void;
  /** A PNG of the view as it is now, drawn on demand whether or not it is visible (a view scrolled out of sight does not draw by itself). A live view is drawn again on its canvas; other views are drawn in a temporary scene at the host's size and the page's pixel ratio, within the pixel limit. Resolves to `undefined` if WebGL is not available or the context is lost. Use it for captures such as `toPng`, instead of reading the host's picture. */
  capture(): Promise<Blob | undefined>;
  /** Creates the view's still if needed (one at a time, with the same renderer) and shows it. Call it when the view becomes visible. */
  showStill(): Promise<Still | undefined>;
  dispose(): void;
}

export interface RendererStats {
  /** WebGL contexts created so far: 1, unless one was released while hidden. */
  contexts: number;
  /** Draws of live views. */
  draws: number;
  /** Stills made. */
  snapshots: number;
  live: boolean;
  lost: boolean;
  /** The canvas's current size in device pixels. */
  canvas: { width: number; height: number; pixels: number };
  frames: Scheduler["stats"];
  assets: ReturnType<AssetCache["stats"]>;
  stills: { count: number; bytes: number };
}

export interface SharedRenderer<T extends ThreeLike = ThreeLike> {
  view(host: HTMLElement, item: Item3D<T>, options?: ViewOptions): View;
  /** The view that is live, if any. */
  readonly focused: View | undefined;
  readonly stats: RendererStats;
  readonly assets: AssetCache;
  readonly stills: StillCache;
  readonly scheduler: Scheduler;
  /** Disposes everything: views, context, assets and stills. */
  dispose(): void;
}
