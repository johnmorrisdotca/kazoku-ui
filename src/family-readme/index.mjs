// family-readme: writes the README's "The family" block from the list in family-template, so that every package's README
// has the same text. It is part of kazoku-ui
// (@johnmorrisdotca/kazoku-ui/family-readme); packages do not keep copies.
//
//   kazoku-family-readme           rewrite the block in README.md
//   kazoku-family-readme --check   exit 1 with a message when README.md's block is out of date
//
// The block sits between two markers, under "The family", or "The family / ファミリー" in a README whose headings are in two languages:
//
//   <!-- family:start (…) -->  …  <!-- family:end -->
//
// The package's own name comes from package.json. The block gives no number of packages, which would go out of date; it links to the page that lists them.
import { FAMILY, FAMILY_NOT_ON_NPM, familyGroupsFor, familyRepo } from "../family-template/index.mjs";

const OWNER = "johnmorrisdotca";
const CARDS = `https://${OWNER}.github.io/kazoku-ui/cards/`;
const NUMBERS = `https://${OWNER}.github.io/kazoku-ui/numbers/`;
export const FAMILY_BLOCK_START = "<!-- family:start (made by kazoku-family-readme from @johnmorrisdotca/kazoku-ui/family-template; change that, not this) -->";
export const FAMILY_BLOCK_END = "<!-- family:end -->";

// A few words about each package for the README block. Keep them short: every README has the block, and READMEs have a size limit.
// FAMILY_PITCH has a longer line about each package, for the footer's tooltips.
const TAGLINES = {
  korokoro: ["dice and their odds", "ダイスと出目の確率"],
  kyuubu: ["a cube puzzle, 2×2 to 7×7", "回して遊ぶキューブパズル（2×2〜7×7）"],
  hitotsu: ["a coloured-card shedding game", "色つきのカードを出し切るゲーム"],
  toranpu: ["playing cards and solitaire", "トランプとソリティア"],
  tane: ["seeded random numbers", "シード値で再現できる乱数"],
  narabe: ["abstract board games on one engine", "一つのエンジンで動くアブストラクトゲーム"],
  tenka: ["a conquest game on a real map", "実際の地図で遊ぶ征服ゲーム"],
  kumimoji: ["a fast crossword tile game", "文字タイルをクロスワードのように並べて速さを競うゲーム"],
  tsunagi: ["a connect-the-pairs puzzle", "ペアを線でつなぐ論理パズル"],
  jarajara: ["mahjong tiles as SVG", "SVG の麻雀牌"],
  suido: ["a pipe puzzle", "パイプをつなぐパズル"],
  domino: ["dominoes and Mexican Train", "ドミノとメキシカントレイン"],
  kotoba: ["word lists and word-game rules", "単語リストとことば遊びのルール"],
  sugoroku: ["backgammon and its variants", "バックギャモンとその派生ルール"],
  kazu: ["Sudoku and other number puzzles", "ナンプレなどの数字パズル"],
  meikyuu: ["mazes on grids of many shapes", "さまざまな形のマスで作る迷路"],
  hikidashi: ["tools for Japanese text", "日本語の文章に使える小さなツール"],
  "chikyu-earth": ["a line-drawn globe", "線画の地球儀"],
  chizu: ["maps of the world and its regions", "世界と各地域の地図"],
  "hako-devices": ["computer, phone and console drawings", "コンピューター、携帯電話、ゲーム機の図"],
  "hoshi-stars": ["stars, constellations and sky maps", "恒星、星座、星図"],
  bushu: ["find a kanji by its parts", "漢字を部品から探す"],
  tobiishi: ["peg solitaire", "ペグ・ソリティア"],
  jirai: ["minesweeper with no guessing", "当てずっぽうに頼らず解けるマインスイーパー"],
  gunjin: ["hidden-rank strategy games", "駒の階級を隠して遊ぶ戦略ゲーム"],
  karakuri: ["eight hyper-casual puzzles", "手軽に遊べる8種類のパズル"],
  houseki: ["gem matching puzzles", "宝石をそろえるパズル"],
  "address-plus": ["address parsing and formatting", "住所の解析と整形"],
  hata: ["flags as SVG", "SVG の旗"],
  kuni: ["countries and their regions", "世界の国と行政区画"],
  kinshu: ["currencies, cash and exchange rates", "通貨、現金、為替レート"],
  "kamon-crests": ["Japanese family crests as SVG", "日本の家紋を SVG で"],
  asanova: ["a single-case Latin and kana display font", "欧文大文字とかなの見出し用書体"],
  darekana: ["Japanese family names looked up", "日本の名字を調べる"],
  dokokana: ["Japanese name search", "日本人の名前の検索"],
  dotastra: ["an alphabet of bars and dots", "棒と点だけのアルファベットのフォント"],
  "kamon-font": ["Japanese family crests as a font", "日本の家紋を収録したフォント"],
  "moji-editor": ["an open-source glyph editor", "フォントの字形を描くオープンソースのエディター"],
  "michroma-jp": ["a wide Latin and kana display font", "横長の欧文・かなの見出し用書体"],
  kirimoji: ["a Japanese word splitter, with readings", "日本語の文章の分かち書きと読み"],
  korasiku: ["many terms found in a text at once", "文章の中の多くの語をまとめて検索"],
  ludishtein: ["the closest word in a list", "いちばん近い単語の検索"],
  nanori: ["Japanese names for test data", "テストデータ用の日本人の名前"],
  "uchusen-rockets": ["rocket drawings and 3D views", "ロケットの図と3D表示"],
  "wakusei-planets": ["the Sun, planets and moons", "太陽、惑星、衛星"],
  "rest-in-pieces": ["seeded test data and REST APIs", "シード値で再現できるテストデータと REST API"],
  "sumilabu-client": ["a ticket and telemetry client", "チケットとテレメトリーのクライアント"],
  "kyogijo-stadiums": ["sports venues drawn to scale", "縮尺どおりに描いた競技場"],
  "taisen-brackets": ["tournament brackets as SVG", "SVG のトーナメント表"],
  "tatemono-towers": ["towers and buildings drawn to scale", "縮尺どおりに描いた塔や建物"],
  "fune-ships": ["real ships in 3D", "3Dの本物の船"],
  "hito-people": ["moving 3D people, crowds, swimmers and divers", "動く3Dの人、群衆、泳ぐ人、ダイバー"],
  "ikimono-animals": ["animals in 3D that move", "3Dで動く生き物"],
  "tsumiki-bricks": ["animals, houses and pictures in toy bricks", "おもちゃのブロックの動物、家、絵"],
  "dougu-sports": ["sports emblems and gear as SVG", "SVG のスポーツのエンブレムと用具"],
  "senshu-jerseys": ["sports jerseys and kits as SVG", "SVG のスポーツ用ジャージとユニフォーム"],
  "fuda-cards": ["frames for collectible cards", "コレクション用のカード枠"],
  jisho: ["Japanese words and kanji", "日本語の単語と漢字"],
  "meigen-sports": ["sports quotations and history", "スポーツの名言と歴史"],
  "koyomi-calendars": ["calendar icons and calendars as SVG", "SVG のカレンダーアイコンと月間カレンダー"],
};

// npm shows only the first 65,536 characters of a README. These packages have no room for the pictures, so their list has only names and descriptions.
const WITHOUT_PICTURES = ["kazoku-ui", "ludishtein", "rest-in-pieces"];

/** The block for the package `id`: markers included, no trailing newline. */
export function familyReadmeBlock(id) {
  const own = FAMILY.find((one) => one.id === id);
  if (own === undefined) throw new Error(`${id} is not in the family`);
  // One table for every group, so that the columns line up all the way down. A group starts with a row that has only its name.
  // The picture shares the name's cell: in a cell of its own it shrinks to nothing on a phone.
  // The version and the downloads are pictures too (scripts/npm-numbers.mjs), so they stay up to date in a README that has already been published.
  const pictures = !WITHOUT_PICTURES.includes(id);
  const lines = [
    `| Name / 名前 | Description / 説明 |${pictures ? " Version | Downloads<br>last month |" : ""}`,
    `| :-- | :-- |${pictures ? " :-- | --: |" : ""}`,
    ...familyGroupsFor(id).flatMap((group) => [
      `| **${group.en === group.ja ? group.en : `${group.en} / ${group.ja}`}** | |${pictures ? " | |" : ""}`,
      ...group.members.map((memberId) => {
        const one = FAMILY.find((entry) => entry.id === memberId);
        const tagline = TAGLINES[one.id];
        if (tagline === undefined) throw new Error(`${one.id} has no line in TAGLINES (src/family-readme/index.mjs)`);
        const [en, ja] = tagline;
        const unpublished = FAMILY_NOT_ON_NPM.includes(one.id);
        const number = (kind, alt) => unpublished ? "" : `![${alt}](${NUMBERS}${one.id}-${kind}.svg)`;
        return `| ${pictures ? `<img src="${CARDS}${one.id}.webp" width="40" align="middle" alt=""> ` : ""}**[${one.name}](${familyRepo(one.id)})** ${one.kana} | ${en[0].toUpperCase()}${en.slice(1)}${unpublished ? ". Not on npm yet." : ""}<br>${ja}${unpublished ? "。npm ではまだ公開していません。" : ""} |${pictures ? ` ${number("v", "version")} | ${number("d", "downloads")} |` : ""}`;
      }),
    ]),
  ];
  return [
    FAMILY_BLOCK_START,
    `${own.name} is one of a family of small packages, all made for the same site. [See them all](https://${OWNER}.github.io/).`,
    `Each is at [github.com/${OWNER}](https://github.com/${OWNER}) or [github.com/spxis](https://github.com/spxis). ${own.licence === undefined ? "Each is MIT unless it says otherwise." : `${own.name} is under ${own.licence.name}; the others are under MIT unless they say otherwise.`}`,
    "",
    `${own.name} は、同じサイトのために作られた小さなパッケージのファミリーの一つです。すべてのパッケージは[一覧ページ](https://${OWNER}.github.io/)で見られます。どのパッケージも上の2つのアカウントのどちらかにあります。${own.licence === undefined ? "特に書かれていなければ、ライセンスは MIT です。" : `${own.name} のライセンスは ${own.licence.name} です。ほかのパッケージは、特に書かれていなければ MIT ライセンスです。`}`,
    "",
    ...lines,
    "",
    `**This package is ${own.name}.** All the demos share one header and footer and link to each other.`,
    "",
    `**このパッケージは ${own.name} です。** デモはすべて同じヘッダーとフッターを使っていて、どのデモからもほかのデモに移れます。`,
    FAMILY_BLOCK_END,
  ].join("\n");
}

// Matches a README whose other headings are already "English / 日本語". An English-only README keeps its "The family" heading, which its README lint requires.
const TWO_LANGUAGE_HEADING = /^#{2,3} (?!The family\b)[^\n]+ \/ [^\n]*[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/mu;

/** The README with an updated family block. In a two-language README, the heading above it is also written in both languages. */
export function withFamilyBlock(readme, id) {
  const start = readme.indexOf("<!-- family:start");
  const end = readme.indexOf(FAMILY_BLOCK_END);
  if (start < 0 || end < start) return null;
  let before = readme.slice(0, start);
  if (TWO_LANGUAGE_HEADING.test(before)) before = before.replace(/(^|\n)(#{2,3} The family)([ \t]*(?:\r?\n[ \t]*)+)$/, "$1$2 / ファミリー$3");
  return before + familyReadmeBlock(id) + readme.slice(end + FAMILY_BLOCK_END.length);
}

/** The README's current family block, including markers, or `null`. */
export function familyBlockOf(readme) {
  const start = readme.indexOf("<!-- family:start");
  const end = readme.indexOf(FAMILY_BLOCK_END);
  return start < 0 || end < start ? null : readme.slice(start, end + FAMILY_BLOCK_END.length);
}
