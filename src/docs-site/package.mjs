// The package being documented: package.json, the family's lines on it, and docs/site.json. Part of docs-site (see index.mjs).
import { existsSync } from "node:fs";
import { join, relative, resolve } from "node:path";

import { FAMILY, FAMILY_PITCH } from "../family-template/index.mjs";
import { OWNER } from "./constants.mjs";
import { read } from "./text.mjs";

/** The site's information about the package in `root`. */
export function packageOf(root) {
  const pkg = JSON.parse(read(join(root, "package.json")));
  const id = pkg.name.replace(/^@[^/]+\//, "");
  const member = FAMILY.find((one) => one.id === id);
  const configFile = join(root, "docs", "site.json");
  const config = existsSync(configFile) ? JSON.parse(read(configFile)) : {};
  const repositoryRoot = resolve(root, config.repositoryRoot ?? ".");
  if (relative(repositoryRoot, resolve(root)).startsWith("..")) throw new Error("docs/site.json repositoryRoot must contain the package root");
  const name = member?.name ?? config.title ?? id;
  const kana = member?.kana ?? config.kana ?? "";
  const pitchEn = config.pitch?.en ?? (FAMILY_PITCH[id] ? FAMILY_PITCH[id][0].toUpperCase() + FAMILY_PITCH[id].slice(1) + "." : pkg.description);
  const repoUrl = member?.repo ?? `https://github.com/${OWNER}/${id}`;
  const siteUrl = (pkg.homepage ?? `https://${OWNER}.github.io/${id}/`).replace(/\/?$/, "/");
  const sizesFile = join(root, "docs", "bundle-size.json");
  const sizes = existsSync(sizesFile) ? JSON.parse(read(sizesFile)) : null;
  const inFamily = member !== undefined;
  const job = typeof config.job === "string" && config.job.trim() !== "" ? config.job.trim() : null;
  return {
    root, repositoryRoot, pkg, id, name, kana, inFamily, job, headline: `${name}${kana ? ` ${kana}` : ""}${job ? ` — ${job}` : ""}`, repoUrl, siteUrl, docsUrl: `${siteUrl}docs/`, sizes,
    icon: config.icon ?? "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' rx='20' fill='%232f5d4a'/%3E%3C/svg%3E",
    pitch: { en: pitchEn, ja: config.pitch?.ja ?? pitchEn },
    nameLine: { en: config.name?.en ?? "", ja: config.name?.ja ?? "" },
    entryTitles: config.entries ?? {},
    home: config.home ?? null,
    script: config.script ?? null,
    credits: config.credits ?? null,
    didYouMean: config.didYouMean ?? true,
  };
}
