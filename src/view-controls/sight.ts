// Tracks whether a view can be seen: on screen (an IntersectionObserver) and in a visible tab. It uses browser APIs only when called, so it can be imported on a server.
import type { ViewController } from "./controller.ts";

/**
 * Calls `tell` with whether `target` can be seen, immediately and on every change. Until the observer first reports, the view counts as not visible, so a view that opens off screen
 * never requests a frame. Without `IntersectionObserver` it counts as on screen. Returns a function that stops watching.
 */
export function watchSight(target: Element, tell: (seen: boolean) => void): () => void {
  const doc = target.ownerDocument as Document | undefined;
  let onScreen = typeof IntersectionObserver !== "function";
  let told: boolean | undefined;
  const check = (): void => {
    const seen = onScreen && doc?.visibilityState !== "hidden";
    if (seen === told) return;
    told = seen;
    tell(seen);
  };
  const observer = onScreen
    ? undefined
    : new IntersectionObserver((entries) => {
        const latest = entries[entries.length - 1];
        if (latest === undefined) return;
        onScreen = latest.isIntersecting;
        check();
      });
  observer?.observe(target);
  doc?.addEventListener?.("visibilitychange", check);
  // Check during the scroll event itself, so a queued frame can be cancelled before it runs. The observer reports only at the next rendering step, which can be a frame later, and that frame would draw a turn nobody sees.
  const onScroll = (): void => {
    const view = doc?.defaultView;
    if (view === undefined || view === null) return;
    const r = target.getBoundingClientRect();
    onScreen = r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < view.innerHeight && r.left < view.innerWidth;
    check();
  };
  doc?.addEventListener?.("scroll", onScroll, true);
  doc?.defaultView?.addEventListener?.("scroll", onScroll);
  // Content inserted above the view can move it off screen without a scroll event (if the page was at the top). The observer would report this only on the next frame, after the queued one had run.
  const body = doc?.body;
  const mutations = typeof MutationObserver === "function" && body !== undefined && body !== null ? new MutationObserver(onScroll) : undefined;
  if (mutations !== undefined && body !== undefined && body !== null) mutations.observe(body, { childList: true });
  check();
  // The observer's first report arrives in a rendering step. While the turn is suspended nothing else requests a frame, and a browser that skips rendering on an idle page may never deliver it. So also read the rectangle in a task: it resumes the turn if the view is on screen, and requests no frame if not.
  const soon = doc?.defaultView?.setTimeout(onScroll, 0);
  return () => {
    if (soon !== undefined) doc?.defaultView?.clearTimeout(soon);
    observer?.disconnect();
    doc?.removeEventListener?.("visibilitychange", check);
    doc?.removeEventListener?.("scroll", onScroll, true);
    doc?.defaultView?.removeEventListener?.("scroll", onScroll);
    mutations?.disconnect();
  };
}

/** Suspends the controller's turn while `target` cannot be seen and resumes it when it can. Returns a function that stops watching and removes its suspension. */
export function turnOnlyInSight(controller: Pick<ViewController, "suspendTurn" | "resumeTurn">, target: Element): () => void {
  let held = false;
  const stop = watchSight(target, (seen) => {
    if (held === !seen) return;
    held = !seen;
    if (held) controller.suspendTurn();
    else controller.resumeTurn();
  });
  return () => {
    stop();
    if (held) controller.resumeTurn();
    held = false;
  };
}
