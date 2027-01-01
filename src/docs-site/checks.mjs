// The checks: errors in `pnpm check` (through src/docs-site.test.js) and in the build. Part of docs-site (see index.mjs).
import { Marked } from "marked";

import { CODE_LANGUAGES, GUIDE_SECTIONS, RUNNABLE } from "./constants.mjs";
import { fencesOf, renderMarkdown, tabOf, tabRuns } from "./markdown.mjs";
import { guideImage, guideLink, modelOf, pagePath, referenceTarget } from "./model.mjs";

/** Lists every problem in a package's docs, as sentences that name the file and the fix; empty if there are none. */
export function docsProblems(root, model = modelOf(root)) {
  const problems = [];
  const { site, reference, guides } = model;
  for (const entry of reference.unread) problems.push(`package.json exports ${entry.importPath} from ${entry.target}, and no source file src/${entry.target.slice(7).replace(/\.js$/, ".ts")} (or .tsx, .mts) is there to read its docs from.`);
  // Kazoku UI checks its generated declaration reference with its own docs:check.
  const requireTSDoc = site.pkg.name !== "@johnmorrisdotca/kazoku-ui";
  for (const item of reference.items) {
    const where = `${item.file}:${item.line} ${item.name} (${item.importPath})`;
    if (item.kind === "namespace") continue;
    if (requireTSDoc && item.summary.trim() === "") problems.push(`${where} has no TSDoc summary: write a doc comment saying what it is.`);
    if (requireTSDoc && item.examples.length === 0) problems.push(`${where} has no @example: add one with a fenced block that imports ${item.importPath} and runs.`);
    item.examples.forEach((example, index) => {
      if (!example.fenced && !requireTSDoc) return;
      if (!example.fenced) problems.push(`${where} @example ${index + 1} has no fenced block.`);
      else if (!CODE_LANGUAGES.has(example.lang)) problems.push(`${where} @example ${index + 1} names no language its fence may use (${example.lang || "none"}).`);
      else if (RUNNABLE.has(example.lang) && !example.flags.includes("no-check") && !example.code.includes(`from "${site.pkg.name}`)) problems.push(`${where} @example ${index + 1} does not import the package by its name ("${site.pkg.name}…"), as a reader would.`);
    });
    if (item.kind === "function" || item.kind === "class") {
      for (const param of item.params) if (requireTSDoc && !param.documented) problems.push(`${where} has no @param for its parameter ${param.name}.`);
      for (const doc of item.paramDocs) if (!item.params.some((param) => param.name.replace(/^\.\.\./, "") === doc.name || param.raw === doc.name)) problems.push(`${where} documents a parameter ${doc.name} it does not have.`);
    }
    if (item.kind === "function" && !item.returns.void) {
      if (requireTSDoc && !item.returnsDoc) problems.push(`${where} has no @returns: say what it returns.`);
      else if (item.returnsDoc && item.returns.nullable && !/\b(null|undefined)\b/.test(item.returnsDoc)) problems.push(`${where} can return ${item.returns.type}, and its @returns does not say what null (or undefined) means.`);
    }
  }
  if (site.home !== null && !guides.some((guide) => guide.lang === "en" && guide.slug === site.home)) problems.push(`docs/site.json names "${site.home}" as its home, and docs/guides/${site.home}.md is not there.`);
  if (site.job === null) problems.push(`docs/site.json has no "job": the plain English words for what ${site.name} does, which every title carries beside the Japanese name ("${site.name}${site.kana ? ` ${site.kana}` : ""} — <job>").`);
  else if (!site.pkg.description?.includes(site.job)) problems.push(`package.json's description does not carry the job, "${site.job}": npm and GitHub show it, so it reads "${site.headline}…".`);
  const sections = new Set(guides.filter((guide) => guide.lang === "en").map((guide) => guide.section));
  for (const section of GUIDE_SECTIONS) if (section !== "learn" && !sections.has(section)) problems.push(`docs/guides/ has no guide whose section is ${section}: add one.`);
  for (const guide of guides) {
    if (!guide.frontMatter) { problems.push(`${guide.file} has no front matter (---, title, section, description, ---).`); continue; }
    for (const problem of guide.frontMatterProblems) problems.push(`${guide.file}:${problem.line} front matter ${problem.text}`);
    if (!guide.title) problems.push(`${guide.file} has no title in its front matter.`);
    if (!guide.description) problems.push(`${guide.file} has no description in its front matter.`);
    if (!GUIDE_SECTIONS.includes(guide.section)) problems.push(`${guide.file} has section "${guide.section}"; it must be one of ${GUIDE_SECTIONS.join(", ")}.`);
    if (guide.lang !== "en" && !model.english.some((one) => one.slug === guide.slug)) problems.push(`${guide.file} has no English guide of the same name in docs/guides/.`);
    let previous = 1;
    let inCode = false;
    guide.body.split("\n").forEach((text, index) => {
      if (/^\s*(```|~~~)/.test(text)) inCode = !inCode;
      const heading = !inCode && /^(#{1,6}) /.exec(text);
      if (!heading) return;
      const level = heading[1].length;
      if (level === 1) problems.push(`${guide.file}:${index + 1} is a # heading; the title is the page's one, so a guide starts at ##.`);
      else if (level > previous + 1) problems.push(`${guide.file}:${index + 1} skips a heading level (${"#".repeat(previous)} to ${heading[1]}).`);
      previous = level;
    });
    for (const fence of fencesOf(guide.body)) if (!CODE_LANGUAGES.has(fence.lang)) problems.push(`${guide.file}:${fence.line} is a fenced block with ${fence.lang ? `the language "${fence.lang}", which is not listed` : "no language"}.`);
    for (const run of tabRuns(new Marked({ gfm: true }).lexer(guide.body))) {
      const names = run.map((token) => tabOf(token.lang));
      if (run.length === 1) problems.push(`${guide.file}: the block with tab="${names[0]}" stands alone; tabs are two or more fenced blocks in a row, each with its tab="…", with only blank lines between.`);
      const twice = names.find((name, index) => names.indexOf(name) !== index);
      if (twice !== undefined) problems.push(`${guide.file}: one set of tabs names "${twice}" twice; give each tab its own name.`);
    }
  }
  // Render every guide and doc comment once to find broken links.
  const anchors = new Map();
  const anchorsOf = (guide) => {
    if (!anchors.has(guide.file)) {
      const headings = [];
      renderMarkdown(guide.body, { headings, resolve: () => null });
      anchors.set(guide.file, new Set(headings.map((heading) => heading.id)));
    }
    return anchors.get(guide.file);
  };
  for (const guide of guides) {
    const from = pagePath(guide.lang, `guides/${guide.slug}.html`);
    renderMarkdown(guide.body, { resolve: (href) => guideLink(model, guide, href, from, problems, anchorsOf), image: (href) => guideImage(model, guide, href, from, problems) });
  }
  for (const item of reference.items) {
    const texts = [item.summary, item.remarks, item.returnsDoc ?? "", ...item.see, ...item.paramDocs.map((doc) => doc.doc), ...item.members.map((member) => member.doc)];
    for (const text of texts) renderMarkdown(text, { resolve: (href) => {
      if (/^(https?:|mailto:|#)/.test(href)) return href;
      if (referenceTarget(model, href) === null) problems.push(`${item.file}:${item.line} ${item.name}: {@link ${href.replace(/^api:/, "")}} names no export.`);
      return href;
    } });
  }
  return problems;
}
