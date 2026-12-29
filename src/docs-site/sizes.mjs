// The bundle sizes: each entry point bundled and minified with esbuild, then gzipped, as a user's bundler would. Part of docs-site (see index.mjs).
import { realpathSync } from "node:fs";
import { resolve } from "node:path";
import { gzipSync } from "node:zlib";

import { packageOf } from "./package.mjs";
import { entryPointsOf } from "./reference.mjs";
import { sizeText } from "./text.mjs";

/**
 * { measured, entries: { ".": { minified, gzip, chunks? }, … } } for the package in `root`. Each entry is bundled with splitting. `minified` and `gzip` are what a page downloads to load it: the entry file and
 * the shared files it imports at once, each gzipped by itself. Files loaded on demand (`import()`) are chunks, counted in `chunks`: `{ count, minified, gzip, largestGzip }`, present only when there are some.
 */
export async function measureBundles(root) {
  const site = packageOf(root);
  const esbuild = await import("esbuild");
  const entries = {};
  for (const entry of entryPointsOf(site).filter((one) => one.file !== undefined && one.runtime)) {
    const built = await esbuild.build({ entryPoints: [entry.file], bundle: true, splitting: true, outdir: "out", metafile: true, minify: true, format: "esm", platform: entry.platform, target: "es2020", write: false, logLevel: "silent", loader: { ".css": "text", ".svg": "text", ".txt": "text" }, mainFields: ["module", "main"] });
    // A part loaded later has an entry point of its own, so the entry's output is the one built from its file. The paths are from the working directory.
    const wanted = realpathSync(entry.file);
    const own = Object.entries(built.metafile.outputs).find(([, output]) => output.entryPoint !== undefined && realpathSync(resolve(output.entryPoint)) === wanted)?.[0];
    const atOnce = new Set([own]);
    for (const name of atOnce) for (const one of built.metafile.outputs[name].imports) if (one.kind === "import-statement" && !one.external) atOnce.add(one.path);
    const paths = new Set([...atOnce].map((name) => resolve(name)));
    const files = built.outputFiles.map((file) => ({ atOnce: paths.has(file.path), minified: file.contents.length, gzip: gzipSync(file.contents, { level: 9 }).length }));
    const first = files.filter((file) => file.atOnce);
    const lazy = files.filter((file) => !file.atOnce);
    entries[entry.key] = { minified: first.reduce((sum, one) => sum + one.minified, 0), gzip: first.reduce((sum, one) => sum + one.gzip, 0) };
    if (lazy.length > 0) entries[entry.key].chunks = { count: lazy.length, minified: lazy.reduce((sum, one) => sum + one.minified, 0), gzip: lazy.reduce((sum, one) => sum + one.gzip, 0), largestGzip: Math.max(...lazy.map((one) => one.gzip)) };
  }
  return { measured: `esbuild ${esbuild.version}, bundled with splitting, minified, ES2020, gzip level 9`, entries };
}
/** The README badge for the package's total size, in the standard format. */
export function sizeBadge(site, gzip) {
  const text = sizeText(gzip);
  return `<a href="${site.docsUrl}api/main/index.html"><img alt="${text} minified and gzipped" src="https://img.shields.io/badge/min%2Bgzip-${encodeURIComponent(text)}-2f5d4a"></a>`;
}
