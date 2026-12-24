// On an iPhone, a quick second tap on a button zooms the page instead of pressing the button again. A page with the frame prevents this. `touch-action: manipulation`
// turns off double-tap zoom for the whole document and leaves pinch zoom, scrolling and panning unchanged. It is set on the document element, from a script (inline style set through the DOM, which
// a content security policy for styles does not block). It is set once, however many frame elements the page has, and removed with the last of them. If the page sets its own `touch-action` on the document, nothing is changed.

const held = new WeakMap<Document, { count: number; ours: boolean }>();

/** Call when a frame element connects, to turn off double-tap zoom. Returns a function that releases this element's request. */
export function holdPresses(doc: Document): () => void {
  const root = doc.documentElement;
  let state = held.get(doc);
  if (state === undefined) {
    state = { count: 0, ours: false };
    held.set(doc, state);
  }
  if (state.count === 0) {
    const own = root.style.touchAction;
    const computed = doc.defaultView?.getComputedStyle(root).touchAction ?? "auto";
    if (own === "" && computed === "auto") {
      root.style.touchAction = "manipulation";
      state.ours = true;
    }
  }
  state.count += 1;
  const mine = state;
  let done = false;
  return () => {
    if (done) return;
    done = true;
    mine.count -= 1;
    if (mine.count === 0 && mine.ours) {
      if (root.style.touchAction === "manipulation") root.style.removeProperty("touch-action");
      mine.ours = false;
    }
  };
}
