import { buildDocsSite } from "@johnmorrisdotca/kazoku-ui/docs-site";
import { buildFamilyParts } from "@johnmorrisdotca/kazoku-ui/family-style";
import { check } from "./docs.mjs";
import { includeDemo } from "./family.mjs";

const problems = check();
if (problems.length) throw new Error(problems.join("\n"));

includeDemo();
await buildFamilyParts();
await buildDocsSite();
console.log("site/ is ready");
