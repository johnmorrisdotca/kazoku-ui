// Keeps an element's `data-scheme="light|dark"` in step with the page: the page's forced theme (`data-theme` on <html>), else the device's setting.
// Element styles use that attribute, so an element is dark on a page that forces dark on a light device. `:host-context` would not work, because Firefox and Safari do not support it.
export function watchScheme(host: HTMLElement): () => void {
  const root = host.ownerDocument.documentElement;
  const media = globalThis.matchMedia?.("(prefers-color-scheme: dark)");
  const update = (): void => {
    const forced = root.getAttribute("data-theme");
    const dark = forced === "dark" || (forced !== "light" && media?.matches === true);
    host.setAttribute("data-scheme", dark ? "dark" : "light");
  };
  update();
  const observer = new MutationObserver(update);
  observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  media?.addEventListener("change", update);
  return () => {
    observer.disconnect();
    media?.removeEventListener("change", update);
  };
}
