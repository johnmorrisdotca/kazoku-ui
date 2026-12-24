// Sorting a table by its headings. The docs pages carry the text of these two functions in their script, so neither uses anything from outside itself but the other.

/**
 * The order of a column's cells, as their positions from the first shown to the last. Numbers sort by value, a time or a size with its unit counted in (20 µs before 0.9 ms),
 * and "2× slower" as a half. Other text sorts as people list it in the given language. Cells with nothing in them, or only a dash, come last either way.
 */
export function tableOrder(texts, { down = false, language = "en" } = {}) {
  const UNITS = { ns: 1e-9, µs: 1e-6, μs: 1e-6, ms: 1e-3, B: 1, kB: 1e3, KB: 1e3, MB: 1e6, GB: 1e9 };
  const collator = new Intl.Collator(language, { numeric: true });
  const numberIn = (text) => {
    if (/^(about the same|ほぼ同じ)/.test(text)) return 1;
    const found = /^[<>≤≥~≈+約]*\s*([−-]?\d[\d,]*(?:\.\d+)?)\s*(ns|µs|μs|ms|B|kB|KB|MB|GB)?(?!\.?\d|\p{Script=Latin})(\s*(?:×|x|倍)\s*(?:slower|遅い))?/u.exec(text);
    if (found === null) return null;
    const number = Number(found[1].replaceAll(",", "").replace("−", "-")) * (UNITS[found[2]] ?? 1);
    return found[3] ? 1 / number : number;
  };
  const cells = texts.map((words, at) => {
    const text = words.trim();
    return { at, text, empty: /^[–—-]?$/.test(text), number: numberIn(text) };
  });
  const filled = cells.filter(({ empty }) => !empty);
  // A column is one of numbers when at least half of its cells start with one.
  const numbers = filled.filter(({ number }) => number !== null).length * 2 >= filled.length;
  const place = ({ empty, number }) => (empty ? 2 : numbers && number === null ? 1 : 0);
  const compare = (one, other) => (numbers && one.number !== null && one.number !== other.number ? one.number - other.number : collator.compare(one.text, other.text));
  return cells.sort((one, other) => place(one) - place(other) || (place(one) === 2 ? 0 : compare(one, other) * (down ? -1 : 1)) || one.at - other.at).map(({ at }) => at);
}

/** Makes the headings of every table in the boxes sort it: up, then down, then back to the order it was written in. */
export function sortTables(hint) {
  for (const table of document.querySelectorAll(".docs-content .fam-table-box > table")) {
    const body = table.tBodies[0];
    const heads = [...(table.tHead?.rows[0]?.cells ?? [])];
    const rows = [...(body?.rows ?? [])];
    if (rows.length < 2 || rows.some((row) => row.cells.length !== heads.length)) continue;
    heads.forEach((head, column) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "docs-sort";
      button.title = hint;
      // A link cannot be inside a button, so such a heading gets the button after its words.
      if (head.querySelector("a, button") === null) button.append(...head.childNodes);
      if (button.textContent.trim() === "") button.setAttribute("aria-label", hint);
      head.append(button);
      button.addEventListener("click", () => {
        const next = { ascending: "descending", descending: "none" }[head.getAttribute("aria-sort")] ?? "ascending";
        for (const other of heads) other.removeAttribute("aria-sort");
        if (next !== "none") head.setAttribute("aria-sort", next);
        const texts = rows.map((row) => row.cells[column].textContent);
        const order = next === "none" ? rows.keys() : tableOrder(texts, { down: next === "descending", language: document.documentElement.lang || "en" });
        body.append(...[...order].map((at) => rows[at]));
      });
    });
  }
}
