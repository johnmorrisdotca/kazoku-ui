// Builds the static demo for GitHub Pages into ./site: the page, its script and styles, and the compiled library beside them.
import { copyFileSync, cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { build } from "esbuild";
import { demoModels } from "./demo-models.mjs";
import { plexCss, plexFiles, plexLicences } from "./fonts.mjs";
import { publishThumbnails, thumbnailHead } from "./family-thumbnail.mjs";
import { sitemapProblems, writeSitemap } from "../src/docs-site/sitemap.mjs";

rmSync("site", { recursive: true, force: true });
mkdirSync("site", { recursive: true });
cpSync("demo", "site", { recursive: true });
// The family's card in the demo's <head> (og:image, twitter:image, the icon), and the three pictures published beside it.
const ALT = "Kazoku UI: the Space Shuttle in 3D, turned and tipped, over the view controls that turn it.";
const pkg = JSON.parse(readFileSync("package.json", "utf8"));
writeFileSync("site/index.html", readFileSync("demo/index.html", "utf8").replace("</head>", `  ${thumbnailHead(pkg, { alt: ALT })}\n</head>`));
publishThumbnails(".", "site");
// The declarations are for editors, not for a browser.
cpSync("dist", "site/dist", { recursive: true, filter: (from) => !/\.d\.ts$/.test(from) });
// The renderer demo's copy of three.js (the library never bundles it; the demo's import map points here).
mkdirSync("site/vendor/three", { recursive: true });
for (const file of ["three.module.js", "three.core.js"]) cpSync(`node_modules/three/build/${file}`, `site/vendor/three/${file}`);
// The collection picker's "Did you mean" (the demo's import map points here).
cpSync("node_modules/@johnmorrisdotca/ludishtein/dist", "site/vendor/ludishtein", { recursive: true, filter: (from) => !/\.d\.ts$/.test(from) });
await demoModels("site/vendor/models");
// The page of the React parts: React and Radix UI in one file, for the demo only.
await build({ entryPoints: ["demo/react.jsx"], bundle: true, minify: true, format: "esm", jsx: "automatic", define: { "process.env.NODE_ENV": '"production"' }, outfile: "site/react.js", logLevel: "warning" });
rmSync("site/react.jsx");
// The demo's fonts (IBM Plex, SIL OFL 1.1), from the demo's own address.
mkdirSync("site/fonts", { recursive: true });
writeFileSync("site/fonts/plex.css", plexCss());
for (const { file, path } of [...plexFiles(), ...plexLicences()]) copyFileSync(path, `site/fonts/${file}`);
const map = { out: "site", siteUrl: pkg.homepage };
writeSitemap(map);
const wrong = sitemapProblems(map);
if (wrong.length > 0) throw new Error(`The site map is wrong:\n- ${wrong.join("\n- ")}`);
console.log("site/ is ready");
