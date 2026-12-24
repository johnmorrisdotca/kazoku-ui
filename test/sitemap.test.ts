import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "vitest";

const map = (await import(new URL("../src/docs-site/sitemap.mjs", import.meta.url).href)) as {
  writeSitemap(options: { out: string; siteUrl: string }): { addresses: number; bytes: number };
  sitemapProblems(options: { out: string; siteUrl: string }): string[];
};

const siteUrl = "https://example.github.io/thing/";
const page = (head = "") => `<!doctype html><html><head><title>A page</title>${head}</head><body></body></html>`;
const alternates = `<link rel="alternate" hreflang="en" href="${siteUrl}docs/" /><link rel="alternate" hreflang="ja" href="${siteUrl}docs/ja/" /><link rel="alternate" hreflang="x-default" href="${siteUrl}docs/" />`;

function site(files: Record<string, string>) {
  const out = mkdtempSync(join(tmpdir(), "site-map-"));
  const put = (path: string, text: string) => {
    mkdirSync(dirname(join(out, path)), { recursive: true });
    writeFileSync(join(out, path), text.replace("<body></body>", `<body>${path}</body>`));
  };
  for (const [path, text] of Object.entries(files)) put(path, text);
  const read = (path: string) => readFileSync(join(out, path), "utf8");
  return { out, put, read, options: { out, siteUrl } };
}

test("the map lists the pages a person should land on, once each, and gives them canonical links", () => {
  const { out, read, options } = site({
    "index.html": page(),
    "flags.html": page(`<meta name="description" content="a > b" />`),
    "embed-panel.html": page(),
    "docs/index.html": page(alternates),
    "docs/ja/index.html": page(alternates),
    "embed.html": page(),
    "embed/card/index.html": page(),
    "embed-3d.html": page(),
    "card-embed.html": page(),
    "react-check.html": page(),
    "test.html": page(),
    "404.html": page(),
    "hidden.html": page(`<meta content="noindex, follow" name="robots">`),
    "moved.html": page(`<meta http-equiv="refresh" content="0; url=docs/" />`),
    "commented.html": page(`<!-- <meta name="robots" content="noindex" /> -->`),
    "vendor/three/example.html": page(),
    "examples/react/index.html": page(),
    "examples/index.html": page(),
    "part.html": "<p>a fragment</p>",
  });
  try {
    const first = map.writeSitemap(options);
    const xml = read("sitemap.xml");
    const listed = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
    assert.deepEqual(listed, ["", "commented.html", "docs/", "docs/ja/", "embed-panel.html", "examples/", "flags.html"].map((path) => siteUrl + path));
    assert.equal(first.addresses, listed.length);
    assert.equal((xml.match(/hreflang="x-default"/g) ?? []).length, 2);
    assert.doesNotMatch(xml, /lastmod/);
    assert.ok(read("docs/ja/index.html").includes(`<link rel="canonical" href="${siteUrl}docs/ja/" />`));
    assert.doesNotMatch(read("embed.html"), /canonical/);
    assert.deepEqual(map.sitemapProblems(options), []);
    map.writeSitemap(options);
    assert.equal(read("sitemap.xml"), xml);
    assert.equal((read("index.html").match(/rel="canonical"/g) ?? []).length, 1);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("a page that is at two addresses is listed once, and both name the shorter address", () => {
  const home = page().replace("<body>", "<body>Home");
  const { out, read, options } = site({ "index.html": home, "demo/index.html": home, "other.html": page() });
  try {
    assert.equal(map.writeSitemap(options).addresses, 2);
    assert.doesNotMatch(read("sitemap.xml"), /demo/);
    assert.ok(read("demo/index.html").includes(`<link rel="canonical" href="${siteUrl}" />`));
    assert.equal(read("index.html"), read("demo/index.html"));
    assert.deepEqual(map.sitemapProblems(options), []);
    assert.equal(map.writeSitemap(options).addresses, 2);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("the check names a missing page, a page left out, another canonical address, a one-sided alternate and broken XML", () => {
  const { out, put, read, options } = site({ "index.html": page(), "gone.html": page() });
  const problems = () => map.sitemapProblems(options).join("\n");
  try {
    assert.match(problems(), /sitemap\.xml is not in the built site/);
    map.writeSitemap(options);
    rmSync(join(out, "gone.html"));
    put("new.html", page());
    assert.match(problems(), /lists https:\/\/example\.github\.io\/thing\/gone\.html, and the built site has no page/);
    assert.match(problems(), /new\.html is not in sitemap\.xml/);
    put("new.html", page(`<link rel="canonical" href="${siteUrl}" />`));
    map.writeSitemap(options);
    assert.match(read("new.html"), /href="https:\/\/example\.github\.io\/thing\/"/);
    assert.match(problems(), /new\.html names https:\/\/example\.github\.io\/thing\/ as its canonical address/);
    put("new.html", page(`<link rel="alternate" hreflang="ja" href="${siteUrl}" />`));
    map.writeSitemap(options);
    assert.match(problems(), /none with hreflang="x-default"/);
    assert.match(problems(), /none that names itself/);
    assert.match(problems(), /does not point back/);
    put("sitemap.xml", read("sitemap.xml").replace("</urlset>", ""));
    assert.match(problems(), /not valid XML/);
    put("sitemap.xml", '<?xml version="1.0"?><urlset><url><loc>a&b</loc></url></urlset>');
    assert.match(problems(), /not valid XML/);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});
