// The demo's 3D models: the Space Shuttle from Uchusen Rockets and Saturn from Wakusei Planets, bundled with the files they read into one folder.
// Development only: nothing in dist imports them. scripts/site.mjs writes them into the site and scripts/dev.mjs serves them, both at vendor/models/.
import { copyFileSync, mkdirSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = (name) => `${root}node_modules/@johnmorrisdotca/${name}/dist`;

export async function demoModels(out) {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(`${out}/models`, { recursive: true });
  for (const part of ["external-tank", "srb", "orbiter"]) copyFileSync(`${dist("uchusen-rockets")}/assets/models/space-shuttle-stack-${part}.glb`, `${out}/models/space-shuttle-stack-${part}.glb`);
  for (const map of ["saturn-512", "saturn-1024", "saturn-ring-2048"]) copyFileSync(`${dist("wakusei-planets")}/textures/${map}.webp`, `${out}/${map}.webp`);
  await build({
    entryPoints: ["shuttle", "saturn"].map((name) => `${root}scripts/demo-models/${name}.mjs`),
    outdir: out,
    bundle: true,
    splitting: true,
    minify: true,
    format: "esm",
    logLevel: "error",
    // Optional extras neither model asks for here.
    external: ["@johnmorrisdotca/hata/*", "@johnmorrisdotca/hoshi-stars/*", "@johnmorrisdotca/kuni/*", "@johnmorrisdotca/chikyu-earth/*", "astronomy-engine"],
    // Saturn carries Kazoku UI's own renderer and controls: this build of them, not the published one it depends on.
    plugins: [{ name: "this-kazoku-ui", setup: (b) => b.onResolve({ filter: /^@johnmorrisdotca\/kazoku-ui\// }, ({ path }) => ({ path: fileURLToPath(import.meta.resolve(path)) })) }],
  });
}
