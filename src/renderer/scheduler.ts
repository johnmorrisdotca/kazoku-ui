// One frame loop for every view on the page. A view is drawn only after `invalidate`, so an idle page requests no frames.
// At most one animation frame is pending, however many views invalidate (a change event during a draw adds no request, a bug that once
// doubled a package's frame requests every frame). Each frame has a budget (draws and milliseconds); the focused view goes first and ambient work is dropped first.
// A view is drawn at most MAX_FPS times a second at any refresh rate, so a turning view uses the same battery on 60, 120 and 144 Hz screens.

/** Maximum draws of one job per second (30): the family's rule for live 3D. A 60 Hz screen draws every second frame, a 120 Hz screen every fourth. */
export const MAX_FPS = 30;
// Frame timestamps are not exact, so an interval slightly short of a whole number of frames still counts. This gives 30 draws at 60 Hz, not 20.
const TOLERANCE_MS = 2;
const GAP_MS = 1000 / MAX_FPS - TOLERANCE_MS;
// The interval check alone would let a screen with frames slightly under half of 33.3 ms (62.5 Hz: 16 ms) draw every second frame, 31.25 times a second. So a job is also not drawn a 31st time within a second: the 30th-last draw must be at least a second old, less the same tolerance.
const WINDOW_MS = 1000 - TOLERANCE_MS;

export interface FrameClock {
  request(callback: (now: number) => void): number;
  cancel(id: number): void;
  now(): number;
}

export const browserClock = (): FrameClock => ({
  request: (callback) => globalThis.requestAnimationFrame(callback),
  cancel: (id) => globalThis.cancelAnimationFrame(id),
  now: () => globalThis.performance.now(),
});

export interface Job {
  /** Draw once. `dt` is seconds since this job's last draw while it kept animating, else 0. A job is drawn at most `MAX_FPS` times a second; an earlier request waits until enough time has passed. Return true to be drawn again next frame (for animation). */
  draw(now: number, dt: number): boolean | void;
}

export type Priority = "focus" | "ambient";

export interface SchedulerOptions {
  clock?: FrameClock;
  /** Maximum jobs drawn in one frame (2). */
  maxDraws?: number;
  /** No new job starts in a frame after this many milliseconds (10). A job already started finishes. */
  budgetMs?: number;
}

export interface SchedulerStats {
  /** Animation frames requested. */
  requests: number;
  /** Frames that ran. */
  frames: number;
  /** Jobs drawn. */
  draws: number;
  /** Jobs left for the next frame because the budget was spent. */
  deferred: number;
}

export interface Scheduler {
  /** Requests a draw. Repeated requests before the draw have no effect. */
  invalidate(job: Job, priority?: Priority): void;
  /** Removes a job (for a disposed view). */
  remove(job: Job): void;
  /** Stops requesting frames (no view is visible). Pauses are counted and nest; drawing resumes when all are undone. */
  pause(): void;
  resume(): void;
  readonly paused: boolean;
  /** True while a requested frame has not yet run. */
  readonly pending: boolean;
  readonly stats: SchedulerStats;
}

export function createScheduler(options: SchedulerOptions = {}): Scheduler {
  const clock = options.clock ?? browserClock();
  const maxDraws = options.maxDraws ?? 2;
  const budgetMs = options.budgetMs ?? 10;
  const dirty = new Map<Job, Priority>();
  const lastDraw = new Map<Job, number>();
  // When each job last drew. The limit applies to a view invalidated on every pointer move as well as to an animation.
  let drewAt = new WeakMap<Job, number>();
  // The times of each job's last MAX_FPS draws, oldest first, to limit the count per second.
  const recent = new WeakMap<Job, number[]>();
  const allowed = (job: Job, now: number): boolean => {
    if (now - (drewAt.get(job) ?? -Infinity) < GAP_MS) return false;
    const times = recent.get(job);
    return times === undefined || times.length < MAX_FPS || now - times[times.length - MAX_FPS]! >= WINDOW_MS;
  };
  const stats: SchedulerStats = { requests: 0, frames: 0, draws: 0, deferred: 0 };
  let frame = 0;
  let running = false;
  let pauses = 0;

  // The only place a frame is requested, and only if none is pending.
  const ensure = (): void => {
    if (frame !== 0 || running || pauses > 0 || dirty.size === 0) return;
    stats.requests += 1;
    frame = clock.request(run);
  };

  function run(now: number): void {
    frame = 0;
    running = true;
    stats.frames += 1;
    const started = clock.now();
    // A job drawn too recently stays dirty and is skipped this frame (another frame is requested below); an idle one draws immediately.
    const order = [...dirty]
      .filter(([job]) => allowed(job, now))
      .sort((a, b) => Number(a[1] === "ambient") - Number(b[1] === "ambient"));
    let drawn = 0;
    try {
      for (const [job, priority] of order) {
        if (drawn >= maxDraws || (drawn > 0 && clock.now() - started > budgetMs)) {
          stats.deferred += order.length - drawn;
          break;
        }
        dirty.delete(job);
        drewAt.set(job, now);
        const times = recent.get(job) ?? [];
        times.push(now);
        if (times.length > MAX_FPS) times.shift();
        recent.set(job, times);
        const before = lastDraw.get(job);
        const dt = before === undefined ? 0 : Math.min(0.1, (now - before) / 1000);
        drawn += 1;
        stats.draws += 1;
        if (job.draw(now, dt) === true) {
          lastDraw.set(job, now);
          dirty.set(job, priority);
        } else lastDraw.delete(job);
      }
    } finally {
      running = false;
      ensure();
    }
  }

  return {
    invalidate(job, priority = "focus") {
      if (!dirty.has(job)) dirty.set(job, priority);
      ensure();
    },
    remove(job) {
      dirty.delete(job);
      lastDraw.delete(job);
      drewAt.delete(job);
      recent.delete(job);
    },
    pause() {
      pauses += 1;
      if (frame !== 0) {
        clock.cancel(frame);
        frame = 0;
      }
    },
    resume() {
      if (pauses === 0) return;
      pauses -= 1;
      // Time spent paused does not count as animation time.
      if (pauses === 0) {
        lastDraw.clear();
        drewAt = new WeakMap();
      }
      ensure();
    },
    get paused() {
      return pauses > 0;
    },
    get pending() {
      return frame !== 0;
    },
    stats,
  };
}
