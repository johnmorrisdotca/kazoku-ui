import assert from "node:assert/strict";
import { test } from "vitest";
import { familyEmbedBuilder } from "../src/family-template/index.mjs";

const options = [
  { id: "count", kind: "number", names: { badge: "count" }, default: 10, range: { min: 1, max: 20 } },
  { id: "mode", kind: "choice", names: { badge: "mode" }, default: "plain", choices: ["plain", "outlined"] },
  { id: "enabled", kind: "boolean", names: { badge: "enabled" }, default: true },
  { id: "caption", kind: "text", names: { badge: "caption" } },
];

type Settings = Record<string, string | number | boolean>;
type Setup = { maker: string; settings: Settings };

const builder = familyEmbedBuilder({
  packageName: "@scope/badge",
  major: 1,
  site: "https://example.com/badge/",
  options,
  makers: {
    badge: {
      names: "badge",
      element: "badge",
      tag: "example-badge",
      embed: "embed.html",
      required: ["enabled"],
      formats: ["element", "react", "url"],
    },
  },
}) as {
  fromAddress(address: string, definitions: typeof options): Setup;
  toAddress(maker: string, definitions: typeof options, settings: Settings): string;
  restoreState(address: string, initial: Record<string, Settings>): Setup;
  codeFor(maker: string, format: string, definitions: typeof options, settings: Settings): string | null;
};

test("a copied builder address keeps required defaults and escapes captions", () => {
  const address = builder.toAddress("badge", options, { count: 10, mode: "plain", enabled: true, caption: "Rock & roll" });

  assert.equal(address, "make=badge&enabled=1&caption=Rock+%26+roll");
  assert.deepEqual(builder.fromAddress(address, options), { maker: "badge", settings: { enabled: true, caption: "Rock & roll" } });
});

test("restoring a builder link clamps numbers, ignores unknown choices and uses the requested values", () => {
  const initial = { badge: { count: 4, mode: "outlined" } };
  assert.deepEqual(
    builder.restoreState("#make=unknown&count=200&mode=unknown&enabled=0", initial),
    { maker: "badge", settings: { count: 20, enabled: false } },
  );
  assert.deepEqual(
    builder.restoreState("#caption=first+visit", initial),
    { maker: "badge", settings: { count: 4, mode: "outlined", caption: "first visit" } },
  );
});

test("generated markup, React props and embed URLs preserve caption text", () => {
  const caption = 'Read "<&>"';
  const settings = { count: 12, mode: "plain", enabled: false, caption };
  const html = builder.codeFor("badge", "element", options, settings);
  assert.ok(html);
  assert.match(html, /<example-badge[\s\S]*count="12"[\s\S]*enabled="false"[\s\S]*caption="Read &quot;&lt;&amp;&gt;&quot;"/);
  assert.doesNotMatch(html, /mode=/);

  const react = builder.codeFor("badge", "react", options, settings);
  assert.ok(react);
  assert.match(react, /count=\{12\}/);
  assert.match(react, /enabled=\{false\}/);
  assert.ok(react.includes('caption={"Read \\"\\u003c&>\\""}'));

  const address = builder.codeFor("badge", "url", options, settings);
  assert.ok(address);
  const url = new URL(address);
  assert.equal(url.pathname, "/badge/embed.html");
  assert.deepEqual([...url.searchParams], [["count", "12"], ["enabled", "0"], ["caption", caption]]);
  assert.equal(builder.codeFor("badge", "vue", options, settings), null);
});
