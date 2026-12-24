// The model: every page, with its address, its language, its words and the links it may use. Part of docs-site (see index.mjs).
import { existsSync, statSync } from "node:fs";
import { join, posix } from "node:path";

import { guidesOf } from "./guides.mjs";
import { packageOf } from "./package.mjs";
import { referenceOf } from "./reference.mjs";
import { hrefFrom } from "./text.mjs";

/** The data the pages are built from, and the links between them. */
export function modelOf(root) {
  const site = packageOf(root);
  const reference = referenceOf(site);
  const guides = guidesOf(site);
  const byName = new Map();
  for (const item of reference.items) byName.set(item.name, [...(byName.get(item.name) ?? []), item]);
  const english = guides.filter((guide) => guide.lang === "en");
  return { site, reference, guides, english, byName };
}
/** The page an `api:` or `entry:` link, or an export's name in backticks, points to, relative to the docs folder; null if none. */
export function referenceTarget(model, href) {
  if (href.startsWith("entry:")) {
    const slug = href.slice(6);
    return model.reference.entries.some((entry) => entry.slug === slug) ? `api/${slug}/index.html` : null;
  }
  const name = href.replace(/^api:/, "");
  const dot = name.indexOf(".");
  if (dot > 0) {
    const [slug, export_] = [name.slice(0, dot), name.slice(dot + 1)];
    const entry = model.reference.entries.find((one) => one.slug === slug);
    const found = entry?.names.find((one) => one.name === export_);
    const item = found && model.reference.items.find((one) => (model.byName.get(export_) ?? []).includes(one) && (one.entry === entry.key || one.alsoIn.includes(entry.importPath)));
    return item?.page ?? null;
  }
  const found = model.byName.get(name) ?? [];
  return found.length === 1 ? found[0].page : null;
}
/** Resolves a guide's link to a URL relative to the page `from`, or records a problem and returns null. */
export function guideLink(model, guide, href, from, problems, anchorsOf) {
  const where = `${guide.file}: the link to "${href}"`;
  if (/^(https?:|mailto:)/.test(href)) return href;
  if (href.startsWith("api:") || href.startsWith("entry:")) {
    const page = referenceTarget(model, href);
    if (page === null) problems.push(`${where} names no export or entry point${href.startsWith("api:") && (model.byName.get(href.slice(4)) ?? []).length > 1 ? " (two entry points export it: write api:<entry>.<name>)" : ""}.`);
    return page === null ? null : hrefFrom(from, pagePath(guide.lang, page));
  }
  const [path, hash] = href.split("#");
  if (path === "") {
    if (hash && !anchorsOf(guide).has(hash)) problems.push(`${where} names no heading on this page.`);
    return `#${hash ?? ""}`;
  }
  const absolute = posix.normalize(posix.join(posix.dirname(guide.file), path));
  const english = guide.lang === "en" ? absolute : absolute.replace(`docs/guides/${guide.lang}/`, "docs/guides/");
  const target = model.english.find((one) => one.file === english || one.file === absolute);
  if (target) {
    const twin = model.guides.find((one) => one.slug === target.slug && one.lang === guide.lang) ?? target;
    if (hash && !anchorsOf(twin).has(hash)) problems.push(`${where} names no heading in ${twin.file}.`);
    return hrefFrom(from, pagePath(guide.lang, `guides/${target.slug}.html`)) + (hash ? `#${hash}` : "");
  }
  if (posix.basename(absolute) === "CHANGELOG.md" && existsSync(join(model.site.repositoryRoot, absolute))) return hrefFrom(from, pagePath(guide.lang, "changelog.html"));
  if (existsSync(join(model.site.repositoryRoot, absolute)) && !absolute.startsWith("..")) {
    const kind = statSync(join(model.site.repositoryRoot, absolute)).isDirectory() ? "tree" : "blob";
    return `${model.site.repoUrl}/${kind}/main/${absolute}${hash ? `#${hash}` : ""}`;
  }
  problems.push(`${where} leads to nothing: ${absolute} is not a guide or a file of the repository.`);
  return null;
}
/** Resolves a guide's image: a picture under docs/images/ is copied to site/docs/images/ and shown from there; any other file of the repository is shown from GitHub. */
export function guideImage(model, guide, href, from, problems) {
  if (/^(https?:|data:)/.test(href)) return href;
  const absolute = posix.normalize(posix.join(posix.dirname(guide.file), href.split(/[#?]/)[0]));
  if (absolute.startsWith("..") || !existsSync(join(model.site.repositoryRoot, absolute))) {
    problems.push(`${guide.file}: the picture "${href}" is not a file of the repository (${absolute}).`);
    return null;
  }
  if (absolute.startsWith("docs/images/")) return hrefFrom(from, absolute.slice(5));
  return `${model.site.repoUrl}/raw/main/${absolute}`;
}
/** A path relative to the docs folder for a language: "guides/x.html" in Japanese is "ja/guides/x.html". */
export const pagePath = (lang, path) => (lang === "en" ? path : `${lang}/${path}`);
