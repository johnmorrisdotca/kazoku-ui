// The version and last month's downloads of every family package, as small pictures of text that a README can show: numbers/<id>-v.svg and numbers/<id>-d.svg.
// pages.yml runs it once a day and at every push. usage: node scripts/npm-numbers.mjs [folder]
import { mkdirSync, writeFileSync } from "node:fs";
import { FAMILY, FAMILY_NOT_ON_NPM } from "../src/family-template/index.mjs";

const LIVE = "https://johnmorrisdotca.github.io/kazoku-ui/numbers/";

/** `text` as a picture, in a grey that reads on GitHub's light and dark pages. Every digit is given the same width, so that a column of numbers lines up. */
export function numberSvg(text) {
  const widths = [...text].map((c) => (/\d/.test(c) ? 8 : 4));
  const width = Math.max(1, widths.reduce((sum, w) => sum + w, 0));
  const xs = widths.map((w, i) => widths.slice(0, i).reduce((sum, one) => sum + one, w / 2)).join(" ");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="18" viewBox="0 0 ${width} 18"><text x="${xs}" y="14" text-anchor="middle" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif" font-size="14" fill="#747c85">${text}</text></svg>\n`;
}

async function json(url) {
  for (let tries = 1; ; tries += 1) {
    const answer = await fetch(url).catch(() => null);
    if (answer?.ok) return answer.json();
    if (answer?.status === 404) return {};
    if (tries === 5) throw new Error(`${url}: ${answer?.status ?? "no answer"}`);
    await new Promise((done) => setTimeout(done, tries * 5000));
  }
}

async function main(folder) {
  mkdirSync(folder, { recursive: true });
  const waiting = FAMILY.filter(({ id }) => !FAMILY_NOT_ON_NPM.includes(id)).flatMap(({ id }) => {
    const name = `@johnmorrisdotca/${id}`;
    return [
      [`${id}-v`, async () => (await json(`https://registry.npmjs.org/${name}/latest`)).version ?? ""],
      [`${id}-d`, async () => (await json(`https://api.npmjs.org/downloads/point/last-month/${name}`)).downloads?.toLocaleString("en") ?? ""],
    ];
  });
  const kept = [];
  const work = async () => {
    for (let next = waiting.shift(); next; next = waiting.shift()) {
      const [file, read] = next;
      // When npm does not answer, the picture already on the site stays; a new package's is empty until the next day.
      const svg = await read().then(numberSvg, async () => {
        const live = await fetch(`${LIVE}${file}.svg`).catch(() => null);
        kept.push(file);
        return live?.ok ? live.text() : numberSvg("");
      });
      writeFileSync(`${folder}/${file}.svg`, svg);
    }
  };
  await Promise.all(Array.from({ length: 2 }, work));
  console.log(`${folder}: the npm numbers are written${kept.length ? `; kept from before: ${kept.join(", ")}` : ""}`);
}

if (import.meta.main) await main(process.argv[2] ?? "site/numbers");
