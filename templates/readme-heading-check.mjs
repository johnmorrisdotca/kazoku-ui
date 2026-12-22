// Fold this check into readme-standard/readme-lint.mjs in the shared .github repository,
// then copy that lint to packages as scripts/readme-lint.mjs. Use its existing parts(readme).
// In lintReadme, add: for (const message of bilingualHeadingFaults(parts(readme), properNames)) fault(message);
// Supply a set of exact proper-name headings for the package, if it has any.
// Match REQUIRED_SECTIONS and REQUIRED_SUBSECTIONS, and the lint's own comparisons with "Examples" and "API", against the English
// part of each title: title.split(" / ")[0]. Until the lint does, a README with two-language headings fails its section checks.

export function bilingualHeadingFaults(parts, properNames = new Set()) {
  const faults = [];
  const generated = new Set();
  for (const part of parts) {
    if (part.type !== "prose") continue;
    for (const [index, line] of part.text.split("\n").entries()) {
      for (const [, name, edge] of line.matchAll(/<!--\s*([^\s:]+):(start|end)\b[^>]*-->/g)) {
        if (edge === "start") generated.add(name);
        else generated.delete(name);
      }
      if (generated.size > 0) continue;

      const heading = /^ {0,3}#{2,6}[ \t]+(.+?)[ \t]*$/.exec(line);
      if (!heading) continue;
      const title = heading[1].replace(/[ \t]+#+$/, "").trim();
      const code = /^(`+)(?!`)(.+?)(?<!`)\1$/.exec(title);
      if (!title || properNames.has(title) || (code && !code[2].includes(code[1]))) continue;
      const [en, ja, extra] = title.split(" / ");
      if (extra === undefined && /\p{Script=Latin}/u.test(en) && /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(ja ?? "")) continue;
      faults.push(`Line ${part.line + index}: write "${title}" as "English / 日本語" with the English heading first.`);
    }
  }
  return faults;
}
