// family-readme: writes the README's "The family" block from the one list of the family in family-template, so that every
// package's README says the same thing and none of them is typed by hand. It lives in kazoku-ui
// (@johnmorrisdotca/kazoku-ui/family-readme); a package never keeps a copy.
//
//   kazoku-family-readme           rewrite the block in README.md
//   kazoku-family-readme --check   exit 1, and say so, when README.md's block is not the written one
//
// The block sits between two markers, under "The family", or "The family / ファミリー" in a README whose headings are in two languages:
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
  korokoro: ["dice and their odds", "ダイスと出目の確率"],
  kyuubu: ["a turning cube, 2×2 to 7×7", "回して遊ぶキューブ（2×2〜7×7）"],
  hitotsu: ["a colour-card shedding game", "色つきのカードを出し切るゲーム"],
  toranpu: ["playing cards and solitaires", "トランプとソリティア"],
  tane: ["seeded random numbers", "シード値で再現できる乱数"],
  narabe: ["abstract board games, one engine", "アブストラクトなボードゲームを一つのエンジンで"],
  tenka: ["world conquest on a real map", "実際の地図で世界を征服"],
  kumimoji: ["a crossword tile race", "文字タイルをクロスワードのように並べて速さを競うゲーム"],
  tsunagi: ["a line-joining logic puzzle", "線をつなぐ論理パズル"],
  jarajara: ["mahjong tiles as SVG", "SVG の麻雀牌"],
  suido: ["a pipe puzzle", "パイプをつなぐパズル"],
  domino: ["dominoes and Mexican Train", "ドミノと Mexican Train"],
  kotoba: ["word lists and word-game rules", "単語リストとことば遊びのルール"],
  sugoroku: ["backgammon and its variants", "バックギャモンとその派生ルール"],
  kazu: ["Sudoku and other number puzzles", "数独などの数字パズル"],
  meikyuu: ["mazes on many grids", "さまざまな形のマスで作る迷路"],
  hikidashi: ["small Japanese text tools", "日本語の文章に使える小さなツール"],
  "chikyu-earth": ["a line-drawn globe", "線画の地球儀"],
  chizu: ["maps of the world and its regions", "世界と各地域の地図"],
  "hako-devices": ["computers, phones and consoles, drawn", "コンピューター、携帯電話、ゲーム機の図"],
  "hoshi-stars": ["stars, constellations and sky maps", "恒星、星座、星図"],
  bushu: ["find a kanji by its parts", "漢字を部分から探す"],
  tobiishi: ["peg solitaire", "ペグ・ソリティア"],
  jirai: ["minesweeper with no guessing", "当てずっぽうに頼らず解けるマインスイーパー"],
  gunjin: ["hidden-rank strategy games", "駒の階級を隠して遊ぶ戦略ゲーム"],
  karakuri: ["eight hyper-casual puzzles", "手軽に遊べる8種類のパズル"],
  houseki: ["gem matching puzzles", "宝石をそろえるパズル"],
  "address-plus": ["addresses in seven countries", "7か国の住所"],
  hata: ["flags as SVG", "SVG の旗"],
  kuni: ["countries and their regions", "国とその地域"],
  kinshu: ["currencies, cash and exchange rates", "通貨、現金、為替レート"],
  "kamon-crests": ["Japanese family crests as SVG", "日本の家紋を SVG で"],
  asanova: ["a single-case Latin and kana display font", "欧文大文字とかなの見出し用書体"],
  "kamon-font": ["Japanese family crests as a font", "日本の家紋を収録したフォント"],
  "moji-editor": ["an open-source glyph editor", "オープンソースの文字エディター"],
  "michroma-jp": ["a wide Latin and kana display font", "横長の欧文・かな書体"],
  nanori: ["Japanese names for test data", "テストデータ用の日本人の名前"],
  "uchusen-rockets": ["rockets as drawings and 3D", "ロケットの図と3D表示"],
  "wakusei-planets": ["the Sun, planets and moons", "太陽、惑星、衛星"],
  "rest-in-pieces": ["seeded test data and REST APIs", "シード値で再現できるテストデータと REST API"],
  "sumilabu-client": ["ticket and telemetry client", "チケットとテレメトリーのクライアント"],
  "kyogijo-stadiums": ["sports venues drawn to scale", "縮尺どおりに描いたスポーツ会場"],
  "taisen-brackets": ["tournament brackets as SVG", "SVG のトーナメント表"],
  "dougu-sports": ["sports emblems and gear as SVG", "SVG のスポーツのエンブレムと用具"],
  "senshu-jerseys": ["sports jerseys and kits as SVG", "スポーツのジャージーとユニフォーム一式を SVG で"],
  "fuda-cards": ["collectible card frames", "コレクション用のカード枠"],
  jisho: ["Japanese words and kanji", "日本語の単語と漢字"],
  "meigen-sports": ["sports quotations and history", "スポーツの名言と歴史"],
  "koyomi-calendars": ["calendar icons and months as SVG", "SVG のカレンダーアイコンと月間カレンダー"],
};

const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty", "twenty-one", "twenty-two", "twenty-three", "twenty-four", "twenty-five", "twenty-six", "twenty-seven", "twenty-eight", "twenty-nine", "thirty", "thirty-one", "thirty-two", "thirty-three", "thirty-four", "thirty-five", "thirty-six", "thirty-seven", "thirty-eight", "thirty-nine", "forty", "forty-one", "forty-two", "forty-three", "forty-four", "forty-five", "forty-six", "forty-seven", "forty-eight", "forty-nine", "fifty"];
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
    `**${group.en === group.ja ? group.en : `${group.en} / ${group.ja}`}**`,
    "",
    ...group.members.map((memberId) => {
      const one = FAMILY.find((entry) => entry.id === memberId);
      const tagline = TAGLINES[one.id];
      if (tagline === undefined) throw new Error(`${one.id} has no line in TAGLINES (src/family-readme/index.mjs)`);
      const [en, ja] = tagline;
      const unpublished = FAMILY_NOT_ON_NPM.includes(one.id);
      return [
        `- [${one.name}](${familyRepo(one.id)}) (${one.kana})${familySite(one.id) === familyRepo(one.id) ? "" : `, [demo](${familySite(one.id)})`}: ${en}.${unpublished ? " Not on npm yet." : ""}`,
        `  ${ja}。${unpublished ? "npm ではまだ公開していません。" : ""}`,
      ].join("\n");
    }),
    "",
  ]);
  const count = numberWord(FAMILY.length);
  return [
    FAMILY_BLOCK_START,
    `${own.name} is one of ${count} packages, each made for the same site, each at`,
    `[github.com/${OWNER}](https://github.com/${OWNER}) or [github.com/spxis](https://github.com/spxis). ${own.licence === undefined ? "Each is MIT unless it says otherwise." : `${own.name} is under ${own.licence.name}; the others are MIT unless they say otherwise.`}`,
    "",
    `${own.name} は、同じサイトのために作られた ${FAMILY.length} 個のパッケージの一つです。どのパッケージも上の2か所のいずれかにあります。${own.licence === undefined ? "特に書かれていなければ、ライセンスは MIT です。" : `${own.name} のライセンスは ${own.licence.name} です。ほかのパッケージは、特に書かれていなければ MIT ライセンスです。`}`,
    "",
    ...lines,
    "",
    `**This package is ${own.name}.** The demos of all ${count} share one header and footer, so each links the rest.`,
    "",
    `**このパッケージは ${own.name} です。** ${FAMILY.length} 個のデモはすべて同じヘッダーとフッターを使い、どのデモからもほかのデモに移れます。`,
    FAMILY_BLOCK_END,
  ].join("\n");
}

// A README whose other headings are already "English / 日本語". An English-only README keeps its "The family" heading, which its README lint asks for.
const TWO_LANGUAGE_HEADING = /^#{2,3} (?!The family\b)[^\n]+ \/ [^\n]*[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/mu;

/** The README with its family block refreshed, and, in a two-language README, the heading above it in both languages too. */
export function withFamilyBlock(readme, id) {
  const start = readme.indexOf("<!-- family:start");
  const end = readme.indexOf(FAMILY_BLOCK_END);
  if (start < 0 || end < start) return null;
  let before = readme.slice(0, start);
  if (TWO_LANGUAGE_HEADING.test(before)) before = before.replace(/(^|\n)(#{2,3} The family)([ \t]*(?:\r?\n[ \t]*)+)$/, "$1$2 / ファミリー$3");
  return before + familyReadmeBlock(id) + readme.slice(end + FAMILY_BLOCK_END.length);
}

/** The block as a README holds it now, markers included, or `null`. */
export function familyBlockOf(readme) {
  const start = readme.indexOf("<!-- family:start");
  const end = readme.indexOf(FAMILY_BLOCK_END);
  return start < 0 || end < start ? null : readme.slice(start, end + FAMILY_BLOCK_END.length);
}
