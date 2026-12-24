// The site map and the canonical addresses of a built site. It reads the built HTML, so it covers the demo's pages and the docs' pages in the same way.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, sep } from "node:path";

/** What one site map may hold (sitemaps.org). */
const MAX_ADDRESSES = 50_000;
const MAX_BYTES = 52_428_800;

// Folders of copied libraries, indexes and code samples (a folder under examples/), embed pages (embed-panel.html is a demo of the panel, not an embed) and test pages.
const LEFT_OUT = /(^|\/)(node_modules|vendor|dist|pagefind|embed|examples\/[^/]+)\/|(^|\/)(embed(-(?!panel\.)[^/]*)?|[^/]*-embed|[^/]*-check|test|404)\.html$/;

const escapeXml = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
const unescapeXml = (text) => text.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");

/** The public address of a file of the site: a folder's page is at the folder's address. */
export const addressOf = (siteUrl, file) => siteUrl + encodeURI(file.replace(/(^|\/)index\.html$/, "$1"));

/** The attributes of each <meta> and <link> of a page, outside comments, scripts and templates. */
const headTags = (html) => [...html.replace(/<!--[\s\S]*?-->|<(script|style|template)\b[\s\S]*?<\/\1>/gi, "").matchAll(/<(meta|link)\b((?:"[^"]*"|'[^']*'|[^>"'])*)>/gi)]
  .map(([, tag, text]) => ({ tag: tag.toLowerCase(), ...Object.fromEntries([...text.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g)].map(([, name, a, b, c]) => [name.toLowerCase(), unescapeXml(a ?? b ?? c)])) }));

/** The pages of the built site in `out` for its site map, in the order of their addresses. A page that is the same file as one at a shorter address has that address in `copyOf`. */
function sitePages(out, siteUrl) {
  const pages = readdirSync(out, { recursive: true })
    .map((path) => path.split(sep).join("/"))
    .filter((file) => file.endsWith(".html") && !LEFT_OUT.test(file))
    .flatMap((file) => {
      const html = readFileSync(join(out, file), "utf8");
      const tags = headTags(html);
      const hidden = tags.some((one) => one.tag === "meta" && ((one.name?.toLowerCase() === "robots" && /noindex/i.test(one.content)) || (one["http-equiv"]?.toLowerCase() === "refresh" && /url=/i.test(one.content))));
      // A file without a title is a fragment that a script loads, not a page.
      if (hidden || !html.includes("</title>")) return [];
      const links = tags.filter((one) => one.tag === "link");
      return [{ file, html, address: addressOf(siteUrl, file), canonical: links.find((one) => one.rel === "canonical")?.href, alternates: links.filter((one) => one.rel === "alternate" && one.hreflang).map((one) => ({ lang: one.hreflang, href: one.href })) }];
    })
    .sort((a, b) => a.address.length - b.address.length);
  const first = new Map();
  for (const page of pages) {
    page.copyOf = first.get(page.html);
    if (page.copyOf === undefined) first.set(page.html, page.address);
  }
  return pages.sort((a, b) => (a.address < b.address ? -1 : 1));
}

/**
 * Write `sitemap.xml` for the built site in `out`, and add a canonical link to each listed page that has none.
 * Embed pages, test pages, `noindex` pages and pages that forward are left out. A second copy of a page is left out too, and its canonical link names the first.
 *
 * @example
 * writeSitemap({ out: "site", siteUrl: "https://example.github.io/thing/" }); // { addresses: 12, bytes: 1830 }
 */
export function writeSitemap({ out, siteUrl }) {
  const pages = sitePages(out, siteUrl);
  for (const page of pages) if (page.canonical === undefined) writeFileSync(join(out, page.file), page.html.replace("</title>", () => `</title>\n    <link rel="canonical" href="${escapeXml(page.copyOf ?? page.address)}" />`));
  const listed = pages.filter((page) => page.copyOf === undefined);
  const entries = listed.map((page) => `  <url>\n    <loc>${escapeXml(page.address)}</loc>\n${page.alternates.map((one) => `    <xhtml:link rel="alternate" hreflang="${escapeXml(one.lang)}" href="${escapeXml(one.href)}" />\n`).join("")}  </url>\n`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join("")}</urlset>\n`;
  writeFileSync(join(out, "sitemap.xml"), xml);
  return { addresses: listed.length, bytes: Buffer.byteLength(xml) };
}

/** Whether every tag closes in order and every `&` starts an entity: enough for the XML that `writeSitemap` writes. */
function wellFormed(xml) {
  const open = [];
  const rest = xml.replace(/^<\?xml[^>]*\?>/, "").replace(/<(\/?)([\w:-]+)(?:\s+[\w:-]+="[^"<]*")*\s*(\/?)>/g, (_, closing, name, empty) => {
    if (closing) { if (open.pop() !== name) open.push("?"); }
    else if (!empty) open.push(name);
    return "";
  });
  return open.length === 0 && !rest.includes("<") && !/&(?!(amp|lt|gt|quot|apos|#\d+|#x[\da-fA-F]+);)/.test(xml);
}

/**
 * Lists what is wrong with the site map of the built site in `out`, as sentences that say what to do; empty if nothing is.
 *
 * @example
 * sitemapProblems({ out: "site", siteUrl: "https://example.github.io/thing/" }); // []
 */
export function sitemapProblems({ out, siteUrl }) {
  const file = join(out, "sitemap.xml");
  const again = "build the demo, then run `kazoku-docs-site build` again";
  if (!existsSync(file)) return [`sitemap.xml is not in the built site: ${again}.`];
  const xml = readFileSync(file, "utf8");
  if (!wellFormed(xml)) return [`sitemap.xml is not valid XML: ${again}.`];
  const listed = [...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map((match) => unescapeXml(match[1]));
  const pages = new Map(sitePages(out, siteUrl).filter((page) => page.copyOf === undefined).map((page) => [page.address, page]));
  const problems = [];
  if (listed.length > MAX_ADDRESSES || Buffer.byteLength(xml) > MAX_BYTES) problems.push(`sitemap.xml has ${listed.length} addresses in ${Buffer.byteLength(xml)} bytes: one map may hold ${MAX_ADDRESSES} and ${MAX_BYTES}.`);
  const inMap = new Set();
  for (const address of listed) {
    if (inMap.has(address)) problems.push(`sitemap.xml lists ${address} twice: ${again}.`);
    inMap.add(address);
    if (!pages.has(address)) problems.push(`sitemap.xml lists ${address}, and the built site has no page to list there (missing, a copy, an embed or test page, noindex or a forward): ${again}.`);
  }
  for (const page of pages.values()) {
    if (!inMap.has(page.address)) problems.push(`${page.file} is not in sitemap.xml: ${again}, or give the page noindex.`);
    if (page.canonical !== page.address) problems.push(page.canonical === undefined ? `${page.file} has no canonical link: ${again}.` : `${page.file} names ${page.canonical} as its canonical address, and sitemap.xml lists it at ${page.address}: remove the page's canonical link, or give the page noindex if it is a copy.`);
    if (page.alternates.length === 0) continue;
    if (!page.alternates.some((one) => one.lang === "x-default")) problems.push(`${page.file} has language alternates and none with hreflang="x-default": add one that names the English page.`);
    if (!page.alternates.some((one) => one.href === page.address)) problems.push(`${page.file} has language alternates and none that names itself (${page.address}): add it.`);
    for (const { href } of page.alternates) {
      const other = pages.get(href);
      if (!other) problems.push(`${page.file} names ${href} as an alternate, and that is not a page in sitemap.xml: correct the hreflang link.`);
      else if (!other.alternates.some((one) => one.href === page.address)) problems.push(`${page.file} names ${href} as an alternate, and that page does not point back: give both the same hreflang links.`);
    }
  }
  return [...new Set(problems)];
}
