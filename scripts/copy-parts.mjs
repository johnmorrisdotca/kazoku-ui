// Copies the parts that are written in plain JavaScript (src/<part>/*.mjs, *.d.mts and *.json) and the family stylesheet into dist/, beside what tsc wrote.
import { cpSync, mkdirSync, readdirSync } from "node:fs";
import { join } from "node:path";

const PARTS = ["family-style", "family-template", "family-readme", "docs-site", "wording"];
for (const part of PARTS) {
  mkdirSync(join("dist", part), { recursive: true });
  for (const file of readdirSync(join("src", part)).filter((name) => /\.(mjs|d\.mts|json)$/.test(name))) cpSync(join("src", part, file), join("dist", part, file));
}
cpSync(join("src", "family-style", "family.css"), join("dist", "family.css"));
cpSync(join("src", "react", "react.css"), join("dist", "react.css"));
