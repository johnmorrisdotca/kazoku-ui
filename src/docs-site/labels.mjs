// The short names the contents and the lists show for an entry point or an export, and the import line of one. Part of docs-site (see index.mjs).
/** Keep large sibling resource catalogues on the entry index, with the current resource open beside core entries. */
export function navigationEntries(entries, currentPath) {
  const parentOf = (entry) => entry.key.slice(0, entry.key.lastIndexOf("/"));
  const counts = new Map();
  for (const entry of entries) {
    const parent = parentOf(entry);
    if (parent !== "." && parent !== "") counts.set(parent, (counts.get(parent) ?? 0) + 1);
  }
  return entries.filter((entry) => (counts.get(parentOf(entry)) ?? 0) < 50 || currentPath.startsWith(`api/${entry.slug}/`));
}
/** A short name from an export path: `./deep-sky/shape` is "Deep Sky Shape". Used when the title is still a sentence. */
function pathLabel(key) {
  const parts = String(key ?? "").split("/").filter((bit) => bit && bit !== ".");
  return parts.slice(-2).flatMap((part) => part.split("-")).filter(Boolean)
    .map((word) => (word === "ngc" || word === "ic" ? word.toUpperCase() : word.charAt(0).toUpperCase() + word.slice(1)))
    .join(" ");
}
/** Whether a sidebar name fits on one line: up to six words and 36 characters for text with spaces, else up to 18 characters. */
function labelFits(head, wordsMax = 6) {
  if (!head) return false;
  if (/\s/.test(head)) return head.split(/\s+/).filter(Boolean).length <= wordsMax && [...head].length <= 36;
  return [...head].length <= 18;
}
/**
 * The sidebar name. A short clause before a colon, parenthesis or comma is used.
 * If it is still too long, a name made from the path is used. The entry page and list show the full title.
 */
export function shortLabel(title, key = "") {
  const raw = String(title ?? "").trim();
  const colon = raw.split(/[:：]/)[0].trim();
  let head = (colon.length < raw.length ? colon : raw).split(/[（(]/)[0].trim();
  if (!labelFits(head)) {
    const piece = head.split(/,\s+|、|，/)[0].trim();
    if (piece && piece.length < head.length && labelFits(piece, 4) && !/[とのをにへでやか]$/.test(piece)) head = piece;
  }
  return labelFits(head) ? head : pathLabel(key) || head;
}
export function byShortLabel(a, b) {
  return shortLabel(a.title?.en ?? "", a.key).localeCompare(shortLabel(b.title?.en ?? "", b.key), "en", { sensitivity: "base" });
}
/** A valid TypeScript import for named, type-only and default public exports. */
export function importLineOf(item) {
  const binding = item.name === "default" ? "value" : `{ ${item.name} }`;
  return `import ${item.kind === "type" ? "type " : ""}${binding} from "${item.importPath}";`;
}
