// family-readme: writes the README's "The family" block from the one list of the family in family-template, so that every
// package's README says the same thing and none of them is typed by hand. It lives in kazoku-ui
// (@johnmorrisdotca/kazoku-ui/family-readme); a package never keeps a copy.
//
//   kazoku-family-readme           rewrite the block in README.md
//   kazoku-family-readme --check   exit 1, and say so, when README.md's block is not the written one
//
// The block sits between two markers, under the README's own "The family" heading:
//
//   <!-- family:start (…) -->  …  <!-- family:end -->
//
// Which package is reading is package.json's name, so each README says "is one of N" about itself, N being the length of FAMILY.
import { FAMILY, FAMILY_GROUPS, FAMILY_NOT_ON_NPM, familyRepo, familySite } from "../family-template/index.mjs";

const OWNER = "johnmorrisdotca";
export const FAMILY_BLOCK_START = "<!-- family:start (made by kazoku-family-readme from @johnmorrisdotca/kazoku-ui/family-template; change that, not this) -->";
export const FAMILY_BLOCK_END = "<!-- family:end -->";

// A few words on each package for the README block, which has to stay short: every README carries it, and a README has a size budget.
// The longer line on each package is FAMILY_PITCH, in the footer's tips.
const TAGLINES = {
  korokoro: "dice and their odds",
  kyuubu: "a turning cube, 2×2 to 7×7",
  hitotsu: "a colour-card shedding game",
  toranpu: "playing cards and solitaires",
  tane: "seeded random numbers",
  narabe: "abstract board games, one engine",
  tenka: "world conquest on a real map",
  kumimoji: "a crossword tile race",
  tsunagi: "a line-joining logic puzzle",
  jarajara: "mahjong tiles as SVG",
  suido: "a pipe puzzle",
  domino: "dominoes and Mexican Train",
  kotoba: "word lists and word-game rules",
  sugoroku: "backgammon and its variants",
  kazu: "Sudoku and other number puzzles",
  meikyuu: "mazes on many grids",
  hikidashi: "small Japanese text tools",
  "chikyu-earth": "a line-drawn globe",
  chizu: "maps of the world and its regions",
  "hako-devices": "computers, phones and consoles, drawn",
  "hoshi-stars": "stars, constellations and sky maps",
  bushu: "find a kanji by its parts",
  tobiishi: "peg solitaire",
  jirai: "minesweeper with no guessing",
  gunjin: "hidden-rank strategy games",
  karakuri: "eight hyper-casual puzzles",
  houseki: "gem matching puzzles",
  "address-plus": "addresses in seven countries",
  hata: "flags as SVG",
  kuni: "countries and their regions",
  kinshu: "currencies, cash and exchange rates",
  "kamon-crests": "Japanese family crests as SVG",
  nanori: "Japanese names for test data",
  "uchusen-rockets": "rockets as drawings and 3D",
  "wakusei-planets": "the Sun, planets and moons",
  "rest-in-pieces": "seeded test data and REST APIs",
  "kyogijo-stadiums": "sports venues drawn to scale",
  "taisen-brackets": "tournament brackets as SVG",
  "dougu-sports": "sports emblems and gear as SVG",
  "senshu-jerseys": "sports jerseys and kits as SVG",
  "fuda-cards": "collectible card frames",
  jisho: "Japanese words and kanji",
  "meigen-sports": "sports quotations and history",
  "koyomi-calendars": "calendar icons and months as SVG",
};

const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty", "twenty-one", "twenty-two", "twenty-three", "twenty-four", "twenty-five", "twenty-six", "twenty-seven", "twenty-eight", "twenty-nine", "thirty", "thirty-one", "thirty-two", "thirty-three", "thirty-four", "thirty-five", "thirty-six", "thirty-seven", "thirty-eight", "thirty-nine", "forty", "forty-one", "forty-two", "forty-three", "forty-four", "forty-five"];
const numberWord = (n) => {
  const word = NUMBER_WORDS[n];
  if (word === undefined) throw new Error(`family-readme has no word for ${n} packages: add it to NUMBER_WORDS`);
  return word;
};

/** The block for the package `id`: markers included, no trailing newline. */
export function familyReadmeBlock(id) {
  const own = FAMILY.find((one) => one.id === id);
  if (own === undefined) throw new Error(`${id} is not in the family`);
  const lines = FAMILY_GROUPS.flatMap((group) => [
    `**${group.en}**`,
    "",
    ...group.members.map((memberId) => {
      const one = FAMILY.find((entry) => entry.id === memberId);
      const tagline = TAGLINES[one.id];
      if (tagline === undefined) throw new Error(`${one.id} has no line in TAGLINES (src/family-readme/index.mjs)`);
      return `- [${one.name}](${familyRepo(one.id)}) (${one.kana}), [demo](${familySite(one.id)}): ${tagline}.${FAMILY_NOT_ON_NPM.includes(one.id) ? " Not on npm yet." : ""}`;
    }),
    "",
  ]);
  const count = numberWord(FAMILY.length);
  return [
    FAMILY_BLOCK_START,
    `${own.name} is one of ${count} packages, each made for the same site, each at`,
    `[github.com/${OWNER}](https://github.com/${OWNER}) or [github.com/spxis](https://github.com/spxis). The code of every one is MIT.`,
    "",
    ...lines,
    "",
    `**This package is ${own.name}.** The demos of all ${count} share one header and footer, so each links the rest.`,
    FAMILY_BLOCK_END,
  ].join("\n");
}

/** The README text with the block between the markers replaced, or `null` when it has no markers. */
export function withFamilyBlock(readme, id) {
  const start = readme.indexOf("<!-- family:start");
  const end = readme.indexOf(FAMILY_BLOCK_END);
  if (start < 0 || end < start) return null;
  return readme.slice(0, start) + familyReadmeBlock(id) + readme.slice(end + FAMILY_BLOCK_END.length);
}

/** The block as a README holds it now, markers included, or `null`. */
export function familyBlockOf(readme) {
  const start = readme.indexOf("<!-- family:start");
  const end = readme.indexOf(FAMILY_BLOCK_END);
  return start < 0 || end < start ? null : readme.slice(start, end + FAMILY_BLOCK_END.length);
}
