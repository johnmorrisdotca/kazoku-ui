import { readFileSync, writeFileSync } from "node:fs";
import { familyBlockOf, familyReadmeBlock } from "../src/family-readme/index.mjs";
import { FAMILY } from "../src/family-template/index.mjs";

FAMILY.push({ id: "kazoku-ui", name: "Kazoku UI" });
const readme = readFileSync("README.md", "utf8");
const current = familyBlockOf(readme);
if (current === null) throw new Error("README.md has no family block");
const block = familyReadmeBlock("kazoku-ui")
  .replace(/<img [^>]+> /g, "")
  .replace(/^(\|[^|]*\|[^|]*\|).*$/gm, "$1")
  .replace("線をつなぐ論理パズル", "ペアを線でつなぐ論理パズル");
if (current !== block) {
  if (process.argv.includes("--check")) throw new Error("README.md's family block is out of date");
  writeFileSync("README.md", readme.replace(current, () => block));
}
