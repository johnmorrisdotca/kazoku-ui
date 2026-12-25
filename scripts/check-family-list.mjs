// Fails when a package published under @johnmorrisdotca on npm is missing from the family list.
// A registry that cannot be reached is a warning, not a failure.
import console from "node:console";
import process from "node:process";
import { familyMissing } from "../src/family-template/index.mjs";

const ADDRESS = "https://registry.npmjs.org/-/v1/search?text=@johnmorrisdotca&size=250";
// Old names of renamed packages. They stay on npm, marked as deprecated.
const RENAMED = ["ludishtein-match"];
let names;
try {
  const reply = await fetch(ADDRESS);
  if (!reply.ok) throw new Error(`HTTP ${reply.status}`);
  names = (await reply.json()).objects.map((one) => one.package.name).filter((name) => name.startsWith("@johnmorrisdotca/"));
} catch (error) {
  console.warn(`skip family list check: the npm registry could not be read (${error.message})`);
  process.exit(0);
}
const missing = familyMissing(names).filter((id) => !RENAMED.includes(id));
if (missing.length > 0) {
  console.error(`not in FAMILY (src/family-template/index.mjs): ${missing.join(", ")}. Add each, with its group and pitch.`);
  process.exit(1);
}
console.log(`ok   every package published under @johnmorrisdotca is in the family list (${names.length} published)`);
