// The reference, read from the source with the TypeScript compiler the package is built with. Part of docs-site (see index.mjs).
import { existsSync } from "node:fs";
import { join, relative, resolve } from "node:path";

import { byShortLabel, importLineOf } from "./labels.mjs";
import { toPosix } from "./text.mjs";
import { ts } from "./typescript.mjs";

// ---------------------------------------------------------------------------------------------------------------------
// Workspace packages set docs/site.json repositoryRoot to the repository directory relative to this package.
// Guides, changelog, README and workflows belong there; SDK source and built examples stay in the package.
// A generated type-only entry sets entries[key].source to its declaration file and generatedBy to its writer.
// Both paths are package-relative, must exist inside the repository, and only runtime entries have bundle sizes.
//
// 3. The reference, read from the source with the TypeScript compiler the package is built with.

/** The file an export points to, including when `import` and `require` each have their own `types` and `default`. */
const exportTarget = (entry) => (entry && typeof entry === "object" ? exportTarget(entry.default ?? entry.import ?? entry.types) : entry);
/** The entry points in package.json's exports that are built from a source file: [{ key, importPath, slug, file }]. */
export function entryPointsOf(site) {
  const { root, pkg } = site;
  return Object.entries(pkg.exports ?? { ".": { default: pkg.main } })
    .map(([key, entry]) => [key, exportTarget(entry)])
    .filter(([key, target]) => !key.includes("*") && typeof target === "string" && target.startsWith("./dist/") && (target.endsWith(".js") || target.endsWith(".d.ts")))
    .map(([key, target]) => {
      const platform = site.entryTitles[key]?.platform ?? "neutral";
      if (!["neutral", "browser", "node"].includes(platform)) throw new Error(`docs/site.json platform for ${key} must be neutral, browser or node`);
      const explicit = site.entryTitles[key]?.source;
      const generatedBy = site.entryTitles[key]?.generatedBy;
      if (generatedBy && (relative(site.repositoryRoot, resolve(root, generatedBy)).startsWith("..") || !existsSync(resolve(root, generatedBy)))) throw new Error(`docs/site.json generatedBy for ${key} must exist inside the repository`);
      const base = resolve(root, target.replace("./dist/", "src/").replace(/\.(?:d\.ts|js)$/, ""));
      const file = typeof explicit === "string" ? resolve(root, explicit) : [".ts", ".tsx", ".mts"].map((ext) => base + ext).find((path) => existsSync(path));
      if (file && (relative(site.repositoryRoot, file).startsWith("..") || !existsSync(file))) throw new Error(`docs/site.json source for ${key} must exist inside the repository`);
      return { key, importPath: key === "." ? pkg.name : `${pkg.name}/${key.slice(2)}`, slug: key === "." ? "main" : key.slice(2).replace(/\//g, "-"), file, target, runtime: target.endsWith(".js"), platform, generatedBy };
    });
}
/** The comment at the top of a file, if it describes the file and not the first declaration. */
function moduleDocOf(sourceFile) {
  const text = sourceFile.getFullText();
  const ranges = ts.getLeadingCommentRanges(text, 0) ?? [];
  const first = ranges.find((range) => text.slice(range.pos, range.pos + 3) === "/**");
  if (!first) return "";
  const comment = text.slice(first.pos, first.end);
  const after = text.slice(first.end, first.end + 400);
  const statement = sourceFile.statements[0];
  const aboutFile = /@packageDocumentation|@module/.test(comment) || /^\s*\n\s*\n/.test(after) || /^\s*\/[/*]/.test(after) ||
    (statement && (ts.isExportDeclaration(statement) || ts.isImportDeclaration(statement)));
  if (!aboutFile) return "";
  return comment.replace(/^\/\*\*\s?/, "").replace(/\*\/$/, "").split("\n").map((line) => line.replace(/^\s*\* ?/, "")).filter((line) => !/^@(packageDocumentation|module)\b/.test(line.trim())).join("\n").trim();
}
/** Display parts as Markdown: `{@link name}` and `{@link name | text}` become links to the export. */
function markdownOf(parts = []) {
  let out = "";
  for (let at = 0; at < parts.length; at += 1) {
    const part = parts[at];
    if (part.kind === "link" && part.text.startsWith("{@link")) {
      let target = "";
      let label = "";
      for (at += 1; at < parts.length && !(parts[at].kind === "link" && parts[at].text === "}"); at += 1) {
        if (parts[at].kind === "linkName") target += parts[at].text;
        else if (parts[at].kind === "linkText") label += parts[at].text;
        else target += parts[at].text;
      }
      target = target.trim();
      label = label.replace(/^\s*\|\s*/, "").trim();
      out += /^https?:/.test(target) ? `[${label || target}](${target})` : `[${label ? label : `\`${target}\``}](api:${target})`;
    } else out += part.text;
  }
  return out.trim();
}
/** An @example's text: an optional title, then a fenced block. */
function exampleOf(text) {
  const fence = /```([^\n]*)\n([\s\S]*?)\n?```/.exec(text);
  if (!fence) return { title: text.trim(), info: "", lang: "", flags: [], code: "", fenced: false };
  const [lang = "", ...flags] = fence[1].trim().split(/\s+/);
  return { title: text.slice(0, fence.index).trim(), info: fence[1].trim(), lang, flags, code: fence[2].replace(/\s+$/, ""), fenced: true };
}
const printer = ts.createPrinter({ removeComments: true, newLine: ts.NewLineKind.LineFeed });
const FORMAT = ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope;
const unwrap = (node) => (node && (ts.isAsExpression(node) || ts.isSatisfiesExpression?.(node) || ts.isParenthesizedExpression(node)) ? unwrap(node.expression) : node);
/** The members of an object type, a const object, an interface or a class: [{ name, type, optional, doc }]. */
function membersOf(checker, type, declaration, { skipPrivate = false } = {}) {
  return checker.getPropertiesOfType(type)
    .filter((property) => !property.name.startsWith("__") && !(skipPrivate && property.valueDeclaration && ts.getCombinedModifierFlags(property.valueDeclaration) & (ts.ModifierFlags.Private | ts.ModifierFlags.Protected)) && !property.name.startsWith("#"))
    .map((property) => {
      const memberType = checker.getTypeOfSymbolAtLocation(property, declaration);
      const calls = memberType.getCallSignatures();
      return {
        name: property.name,
        type: calls.length > 0 && property.flags & ts.SymbolFlags.Method ? calls.map((call) => checker.signatureToString(call, declaration, FORMAT)).join("\n") : checker.typeToString(memberType, declaration, FORMAT),
        optional: Boolean(property.flags & ts.SymbolFlags.Optional),
        doc: markdownOf(property.getDocumentationComment(checker)),
      };
    });
}
/**
 * The reference: every entry point and every export, each export once, listed under the first entry point that exports
 * it, not counting the main one (`main`). The main entry point lists everything it exports and links to each export's page.
 */
export function referenceOf(site) {
  const { root } = site;
  const found = entryPointsOf(site);
  const entries = found.filter((entry) => entry.file !== undefined);
  const configFile = join(root, "tsconfig.json");
  const parsed = existsSync(configFile) ? ts.getParsedCommandLineOfConfigFile(configFile, {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => undefined }) : null;
  const program = ts.createProgram(entries.map((entry) => entry.file), { ...(parsed?.options ?? { strict: true, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, allowImportingTsExtensions: true }), noEmit: true });
  const checker = program.getTypeChecker();
  const items = new Map();
  const ordered = [...entries.filter((entry) => entry.key !== "."), ...entries.filter((entry) => entry.key === ".")];
  for (const entry of ordered) {
    const sourceFile = program.getSourceFile(entry.file);
    entry.doc = moduleDocOf(sourceFile);
    entry.title = { en: site.entryTitles[entry.key]?.en ?? (entry.key === "." ? site.name : `/${entry.key.slice(2)}`), ja: site.entryTitles[entry.key]?.ja ?? site.entryTitles[entry.key]?.en ?? (entry.key === "." ? site.name : `/${entry.key.slice(2)}`) };
    entry.names = [];
    const module = checker.getSymbolAtLocation(sourceFile);
    for (const symbol of module ? checker.getExportsOfModule(module) : []) {
      const target = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
      const declaration = target.declarations?.[0] ?? target.valueDeclaration;
      const id = declaration ? `${declaration.getSourceFile().fileName}:${declaration.pos}:${symbol.name}` : `${entry.key}:${symbol.name}`;
      entry.names.push({ name: symbol.name, id });
      if (items.has(id)) {
        items.get(id).alsoIn.push(entry.importPath);
        continue;
      }
      items.set(id, describe(checker, symbol, target, declaration, entry, site));
    }
    entry.names.sort((a, b) => a.name.localeCompare(b.name, "en"));
  }
  // Two exports whose page names differ only in case would collide on a case-insensitive file system.
  for (const entry of entries) {
    const taken = new Set();
    for (const item of [...items.values()].filter((one) => one.entry === entry.key)) {
      let file = item.name;
      while (taken.has(file.toLowerCase())) file += "-";
      taken.add(file.toLowerCase());
      item.page = `api/${entry.slug}/${file}.html`;
    }
  }
  return { entries: entries.sort(byShortLabel), items: [...items.values()], unread: found.filter((entry) => entry.file === undefined) };
}
/** One export, described from its declaration and its doc comment. */
function describe(checker, symbol, target, declaration, entry, site) {
  const sourceFile = declaration?.getSourceFile();
  const statement = declaration && ts.isVariableDeclaration(declaration) ? declaration.parent.parent : declaration;
  const line = sourceFile ? sourceFile.getLineAndCharacterOfPosition(statement.getStart(sourceFile)).line + 1 : 0;
  const tags = target.getJsDocTags(checker);
  const tagText = (tag) => markdownOf(tag.text ?? []);
  const item = {
    name: symbol.name, entry: entry.key, entrySlug: entry.slug, importPath: entry.importPath, alsoIn: [],
    file: entry.generatedBy ? toPosix(relative(site.repositoryRoot, resolve(site.root, entry.generatedBy))) : sourceFile ? toPosix(relative(site.repositoryRoot, sourceFile.fileName)) : "", line, generated: Boolean(entry.generatedBy),
    summary: markdownOf(target.getDocumentationComment(checker)),
    remarks: tags.filter((tag) => tag.name === "remarks").map(tagText).join("\n\n"),
    deprecated: tags.find((tag) => tag.name === "deprecated") ? tagText(tags.find((tag) => tag.name === "deprecated")) || " " : null,
    see: tags.filter((tag) => tag.name === "see").map(tagText),
    examples: tags.filter((tag) => tag.name === "example").map((tag) => exampleOf(markdownOf(tag.text ?? []))),
    paramDocs: tags.filter((tag) => tag.name === "param").map((tag) => {
      const parts = tag.text ?? [];
      const nameIndex = parts.findIndex((part) => part.kind === "parameterName");
      const name = nameIndex >= 0 ? parts[nameIndex].text : "";
      return { name, doc: markdownOf(parts.slice(nameIndex + 1)).replace(/^-\s*/, "") };
    }),
    returnsDoc: tags.find((tag) => tag.name === "returns" || tag.name === "return") ? tagText(tags.find((tag) => tag.name === "returns" || tag.name === "return")).replace(/^-\s*/, "") : null,
    kind: "const", signature: "", params: [], returns: null, members: [],
  };
  if (!declaration) return item;
  const type = checker.getTypeOfSymbolAtLocation(target, declaration);
  const declarationName = symbol.name === "default" ? (declaration.name && ts.isIdentifier(declaration.name) ? declaration.name.text : "value") : symbol.name;
  if (target.flags & ts.SymbolFlags.Module) {
    item.kind = "namespace";
    item.signature = importLineOf(item);
    item.members = checker.getExportsOfModule(target).map((member) => ({ name: member.name, type: "", optional: false, doc: "" }));
  } else if (target.flags & ts.SymbolFlags.Class) {
    item.kind = "class";
    const constructs = type.getConstructSignatures();
    item.signature = [`class ${declarationName}`, ...constructs.map((call) => `new ${declarationName}${checker.signatureToString(call, declaration, FORMAT)}`)].join("\n");
    item.members = membersOf(checker, checker.getDeclaredTypeOfSymbol(target), declaration, { skipPrivate: true });
    const construct = constructs[0];
    if (construct) item.params = paramsOf(checker, construct, item);
  } else if (target.flags & ts.SymbolFlags.Enum) {
    item.kind = "enum";
    item.signature = printer.printNode(ts.EmitHint.Unspecified, declaration, sourceFile);
    item.members = (target.exports ? [...target.exports.values()] : []).map((member) => ({ name: member.name, type: "", optional: false, doc: markdownOf(member.getDocumentationComment(checker)) }));
  } else if (target.flags & (ts.SymbolFlags.TypeAlias | ts.SymbolFlags.Interface)) {
    item.kind = "type";
    item.signature = printer.printNode(ts.EmitHint.Unspecified, declaration, sourceFile).replace(/^export /, "");
    const declared = checker.getDeclaredTypeOfSymbol(target);
    if (!(declared.flags & ts.TypeFlags.Union) && declared.getCallSignatures().length === 0 && (declared.flags & ts.TypeFlags.Object || declared.flags & ts.TypeFlags.Intersection)) item.members = membersOf(checker, declared, declaration);
  } else if (type.getCallSignatures().length > 0) {
    item.kind = "function";
    const calls = type.getCallSignatures();
    item.signature = calls.map((call) => `function ${declarationName}${checker.signatureToString(call, declaration, FORMAT)}`).join("\n");
    item.params = paramsOf(checker, calls[calls.length - 1], item);
    const returnType = checker.getReturnTypeOfSignature(calls[calls.length - 1]);
    item.returns = { type: checker.typeToString(returnType, declaration, FORMAT), doc: item.returnsDoc ?? "", nullable: /\b(null|undefined)\b/.test(checker.typeToString(returnType, declaration, FORMAT)), void: Boolean(returnType.flags & ts.TypeFlags.Void) };
  } else {
    item.kind = "const";
    const typeText = checker.typeToString(type, declaration, FORMAT);
    const initializer = ts.isVariableDeclaration(declaration) ? declaration.initializer : undefined;
    const printed = initializer ? printer.printNode(ts.EmitHint.Expression, initializer, sourceFile) : "";
    item.signature = `const ${declarationName}: ${typeText}${printed && printed.length <= 1600 ? ` = ${printed}` : ""}`;
    if (initializer && ts.isObjectLiteralExpression(unwrap(initializer))) item.members = membersOf(checker, type, declaration);
  }
  return item;
}
/** A signature's parameters, each with its type and @param text; a destructured parameter takes its name from its @param. */
function paramsOf(checker, call, item) {
  return call.getParameters().map((parameter, index) => {
    const node = parameter.valueDeclaration;
    const pattern = node && ts.isParameter(node) && !ts.isIdentifier(node.name);
    const named = item.paramDocs.find((doc) => doc.name === parameter.name);
    const name = pattern ? (item.paramDocs[index]?.name || "options") : parameter.name;
    const doc = named ?? (pattern ? item.paramDocs[index] : undefined);
    return {
      name: `${node && ts.isParameter(node) && node.dotDotDotToken ? "..." : ""}${name}`,
      type: checker.typeToString(checker.getTypeOfSymbolAtLocation(parameter, node ?? item), node, FORMAT),
      optional: Boolean(node && ts.isParameter(node) && (node.questionToken || node.initializer)),
      doc: doc?.doc ?? "",
      documented: doc !== undefined && doc.doc.trim() !== "",
      raw: parameter.name,
    };
  });
}
