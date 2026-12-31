// family-template: the header, the footer and the language chooser that every
// johnmorrisdotca package's demo site shares, along with family.css. It is part of kazoku-ui
// (@johnmorrisdotca/kazoku-ui/family-template); packages do not keep copies.
//
// It also has the only list of the family: FAMILY (the members, in order), FAMILY_PITCH (a line on each) and
// FAMILY_TEMPLATE_VERSION (the day this file was last changed). The footer reads the list, and so does the
// README's "The family" block, which `@johnmorrisdotca/kazoku-ui/family-readme` writes from it. A new package is added
// to the list here, once, with a new version marker; every site picks it up with its next kazoku-ui.
//
// A site script uses it at build time:
//
//   import { FAMILY_SCRIPT, familyFooter, familyHead, familyHeader, familyUnreviewed } from "@johnmorrisdotca/kazoku-ui/family-template";
//
//   const page = `<!doctype html><html lang="en"><head>${familyHead({ id: "kyuubu", title, description })}
//     <link rel="stylesheet" href="family.css" /><link rel="stylesheet" href="site.css" /></head>
//     <body><main>${familyHeader({ id: "kyuubu" })} … ${familyUnreviewed({ id: "kyuubu" })} … ${familyFooter({ id: "kyuubu" })}</main>
//     <script>${FAMILY_SCRIPT}</script><script type="module"> … familyLanguage({ id: "kyuubu", words: WORDS, onChange }) … </script></body></html>`;
//
// The page's own text is a table { en: { pitch, name, nameLink, foot, … }, ja: { … } }; every
// element with data-say="key" is given words[lang][key] as text, never as HTML.
//
// THE HELP SWITCH. The header's Menu carries a "Help" / 「説明」 switch under the cloth patches, a fixed width in
// both languages and no taller than a patch, so that the header wraps and measures the same in both. Off (the
// default), a demo looks unchanged. On, every OPTION ROW shows one short plain line under it,
// saying what the row does and how to use it. A page marks a row with the words for it in both
// languages, and the template does the rest:
//
//   <div class="fam-row" data-help-en="Pick how many dice." data-help-ja="ダイスの数を選びます。">…</div>
//
// - The line is a <p class="fam-help"> the template adds as the row's last child, or right after the
//   element when that is a `.fam-seg` pill (a pill cannot hold a line) or says data-help-after (a
//   container the page's own script fills and walks the children of). It is one full line under the
//   options. It asks for no width of its own, so a row that sits beside others keeps its size, and it
//   takes no room while the switch is off. A page draws nothing itself. Rows a page draws later are
//   found too (a MutationObserver), so a row that is re-rendered keeps its line.
// - Every button inside a marked row that has no title of its own gets the row's line as its hover
//   text, whether the switch is on or off. To give a control its own text, use
//   data-tip-en / data-tip-ja, which set `title` on any element, in a marked row or not.
// - The choice is kept on the device (localStorage "johnmorrisdotca.help", one key for the whole family
//   because the demos share an origin) and can be set in the address (?help=on or ?help=off).
// - <html data-help="on|off"> shows the current state; a "family-help" event ({ detail: { on } }) fires on each change,
//   for components that draw their own rows (with their own text and lines).
// - `familyHelp.refresh()` re-reads the rows now; `familyHelp.on` and `familyHelp.set(true|false)` read and change it.

const OWNER = "johnmorrisdotca";

/** The day this file was last changed. */
export const FAMILY_TEMPLATE_VERSION = "2026-12-28";

/** The packages, one row each, in the order of FAMILY_GROUPS. `kana` is the name in Japanese. `licence` is for a package that is not under MIT: its name and the file that holds it. */
export const FAMILY = [
  { id: "domino", name: "Domino", kana: "ドミノ" },
  { id: "gunjin", name: "Gunjin", kana: "軍人" },
  { id: "hitotsu", name: "Hitotsu", kana: "一つ" },
  { id: "houseki", name: "Houseki", kana: "宝石" },
  { id: "jarajara", name: "Jarajara", kana: "ジャラジャラ" },
  { id: "jirai", name: "Jirai", kana: "地雷" },
  { id: "karakuri", name: "Karakuri", kana: "からくり" },
  { id: "kazu", name: "Kazu", kana: "数" },
  { id: "korokoro", name: "Korokoro", kana: "コロコロ" },
  { id: "kumimoji", name: "Kumimoji", kana: "組み文字" },
  { id: "kyuubu", name: "Kyuubu", kana: "キューブ" },
  { id: "meikyuu", name: "Meikyuu", kana: "迷宮" },
  { id: "narabe", name: "Narabe", kana: "並べ" },
  { id: "sugoroku", name: "Sugoroku", kana: "双六" },
  { id: "suido", name: "Suido", kana: "水道" },
  { id: "tenka", name: "Tenka", kana: "天下" },
  { id: "tobiishi", name: "Tobiishi", kana: "飛び石" },
  { id: "toranpu", name: "Toranpu", kana: "トランプ" },
  { id: "tsunagi", name: "Tsunagi", kana: "繋ぎ" },
  { id: "chizu", name: "Chizu", kana: "地図" },
  { id: "dougu-sports", name: "Dougu Sports", kana: "道具" },
  { id: "fuda-cards", name: "Fuda Cards", kana: "札" },
  { id: "fune-ships", name: "Fune Ships", kana: "船" },
  { id: "hako-devices", name: "Hako Devices", kana: "箱" },
  { id: "hata", name: "Hata", kana: "旗" },
  { id: "hito-people", name: "Hito People", kana: "人" },
  { id: "ikimono-animals", name: "Ikimono Animals", kana: "生き物" },
  { id: "kamon-crests", name: "Kamon Crests", kana: "家紋" },
  { id: "koyomi-calendars", name: "Koyomi Calendars", kana: "暦" },
  { id: "kyogijo-stadiums", name: "Kyogijo Stadiums", kana: "競技場" },
  { id: "senshu-jerseys", name: "Senshu Jerseys", kana: "選手" },
  { id: "taisen-brackets", name: "Taisen Brackets", kana: "対戦" },
  { id: "tatemono-towers", name: "Tatemono Towers", kana: "建物" },
  { id: "tsumiki-bricks", name: "Tsumiki Bricks", kana: "積み木" },
  { id: "bushu", name: "Bushu", kana: "部首" },
  { id: "darekana", name: "Darekana", kana: "誰かな" },
  { id: "jisho", name: "Jisho", kana: "辞書" },
  { id: "kinshu", name: "Kinshu", kana: "金種" },
  { id: "kotoba", name: "Kotoba", kana: "言葉" },
  { id: "kuni", name: "Kuni", kana: "国" },
  { id: "meigen-sports", name: "Meigen Sports", kana: "名言" },
  { id: "nanori", name: "Nanori", kana: "名乗り" },
  { id: "address-plus", name: "Address Plus", kana: "アドレスプラス", mark: ["アドレス", "プラス"], repo: "https://github.com/johnmorrisdotca/address-plus", site: "https://johnmorrisdotca.github.io/address-plus/" },
  { id: "dokokana", name: "Dokokana", kana: "どこかな" },
  { id: "hikidashi", name: "Hikidashi", kana: "引き出し" },
  { id: "kirimoji", name: "Kirimoji", kana: "切り文字" },
  { id: "korasiku", name: "Korasiku", kana: "コラシック" },
  { id: "ludishtein", name: "Ludishtein", kana: "ルーディシュタイン", mark: ["ルーディ", "シュタイン"] },
  { id: "rest-in-pieces", name: "REST in Pieces", kana: "レスト・イン・ピーシーズ", mark: ["レスト・イン・", "ピーシーズ"], repo: "https://github.com/spxis/rest-in-pieces", site: "https://spxis.github.io/rest-in-pieces/" },
  { id: "sumilabu-client", name: "SumiLabu Client", kana: "スミラブ・クライアント", mark: ["スミラブ・", "クライアント"] },
  { id: "tane", name: "Tane", kana: "種" },
  { id: "asanova", name: "Asanova", kana: "アサノヴァ", licence: { name: "OFL 1.1", file: "OFL.txt" } },
  { id: "dotastra", name: "Dotastra", kana: "ドタストラ", licence: { name: "OFL 1.1", file: "OFL.txt" } },
  { id: "kamon-font", name: "Kamon Font", kana: "家紋フォント", mark: ["家紋", "フォント"] },
  { id: "michroma-jp", name: "Microma JP", kana: "ミクロマ", licence: { name: "OFL 1.1", file: "NOTICE.md" } },
  { id: "moji-editor", name: "Moji Editor", kana: "文字エディター", mark: ["文字", "エディター"] },
  { id: "chikyu-earth", name: "Chikyu Earth", kana: "地球" },
  { id: "hoshi-stars", name: "Hoshi Stars", kana: "星" },
  { id: "uchusen-rockets", name: "Uchusen Rockets", kana: "宇宙船" },
  { id: "wakusei-planets", name: "Wakusei Planets", kana: "惑星" },
];

/** The kinds of package. Each package is in one, and its site has that kind's tabs. `more` labels the tab with the rest of the kind; `sections` divides that tab. Members are alphabetical. */
export const FAMILY_GROUPS = [
  {
    id: "games",
    en: "Games",
    ja: "ゲーム",
    more: { en: "More games", ja: "ほかのゲーム" },
    members: ["domino", "gunjin", "hitotsu", "houseki", "jarajara", "jirai", "karakuri", "kazu", "korokoro", "kumimoji", "kyuubu", "meikyuu", "narabe", "sugoroku", "suido", "tenka", "tobiishi", "toranpu", "tsunagi"],
    sections: [
      { en: "Board", ja: "ボードゲーム", members: ["narabe", "sugoroku", "domino", "gunjin", "tenka"] },
      { en: "Cards and tiles", ja: "カードと牌", members: ["toranpu", "hitotsu", "jarajara", "kumimoji"] },
      { en: "Puzzles", ja: "パズル", members: ["tsunagi", "suido", "meikyuu", "kazu", "jirai", "tobiishi", "kyuubu", "houseki", "karakuri"] },
      { en: "Dice", ja: "ダイス", members: ["korokoro"] },
    ],
  },
  {
    id: "drawings",
    en: "Drawings",
    ja: "図とイラスト",
    more: { en: "More drawings", ja: "ほかの図とイラスト" },
    members: ["chizu", "dougu-sports", "fuda-cards", "fune-ships", "hako-devices", "hata", "hito-people", "ikimono-animals", "kamon-crests", "koyomi-calendars", "kyogijo-stadiums", "senshu-jerseys", "taisen-brackets", "tatemono-towers", "tsumiki-bricks"],
  },
  {
    id: "lookups",
    en: "Look-ups",
    ja: "辞典・データ",
    more: { en: "More look-ups", ja: "ほかの辞典・データ" },
    members: ["bushu", "darekana", "jisho", "kinshu", "kotoba", "kuni", "meigen-sports", "nanori"],
  },
  {
    id: "text",
    en: "Text tools",
    ja: "テキストツール",
    more: { en: "More text tools", ja: "ほかのテキストツール" },
    members: ["address-plus", "dokokana", "hikidashi", "kirimoji", "korasiku", "ludishtein"],
  },
  {
    id: "developer",
    en: "Developer tools",
    ja: "開発ツール",
    more: { en: "More developer tools", ja: "ほかの開発ツール" },
    members: ["rest-in-pieces", "sumilabu-client", "tane"],
  },
  {
    id: "fonts",
    en: "Fonts",
    ja: "フォント",
    more: { en: "More fonts", ja: "ほかのフォント" },
    members: ["asanova", "dotastra", "kamon-font", "michroma-jp", "moji-editor"],
  },
  {
    id: "space",
    en: "Space Program X",
    ja: "Space Program X",
    more: { en: "Space Program X", ja: "Space Program X" },
    members: ["chikyu-earth", "hoshi-stars", "uchusen-rockets", "wakusei-planets"],
  },
];

/** FAMILY_GROUPS with the package's own kind first, then the rest in the default order. Any other id gets the default order. */
export function familyGroupsFor(id) {
  return [...FAMILY_GROUPS].sort((a, b) => Number(b.members.includes(id)) - Number(a.members.includes(id)));
}

/**
 * The packages of FAMILY that are not on npm yet. Such a package's header has no npm pill, its footer says so in
 * place of the install line, and the README's line on it ends "Not on npm yet." Take the id out the day it is published.
 */
export const FAMILY_NOT_ON_NPM = ["hito-people", "ikimono-animals", "tsumiki-bricks"];

/** The members of FAMILY that are applications: run from npm with `npx`, never installed into a project. In place of the install line, the "use" tab says that they run on the user's own computer and has the `npx` line. */
export const FAMILY_APPS = ["moji-editor"];

/** Packages under the scope that have no demo site and so are not in FAMILY, such as the shared library. */
export const FAMILY_NOT_SITES = ["kazoku-ui"];

/**
 * The ids in `published` (package names under the scope, with or without the scope) that FAMILY does not list and
 * FAMILY_NOT_SITES does not list. A package published to npm and missing here is missing from every menu and footer.
 */
export function familyMissing(published) {
  return published
    .map((name) => String(name).replace(`@${OWNER}/`, ""))
    .filter((id) => !FAMILY.some((one) => one.id === id) && !FAMILY_NOT_SITES.includes(id));
}

/** One short sentence for each package, shown large under its name. Every package in FAMILY has one: `familyHeader` refuses a package without. */
export const FAMILY_SLOGAN = {
  darekana: "Who carries this Japanese name?",
  kirimoji: "Japanese text, split into words with their readings.",
  dokokana: "Find a Japanese name, however it is typed.",
  korokoro: "Real dice, with the odds of every roll.",
  dotastra: "A space-age alphabet of bars and dots.",
  ludishtein: "Fuzzy matching in microseconds, even in a long list.",
  hikidashi: "Small tools for everyday Japanese text.",
  korasiku: "Thousands of names, found in any text.",
  nanori: "Japanese names for tests, as common as in real life.",
  "rest-in-pieces": "A practice API, slow and broken on demand.",
  "sumilabu-client": "Your ticket board, from your own code.",
  "address-plus": "Postal addresses, read and checked.",
  chizu: "Maps of the world, country by country.",
  hata: "Flags of every country, in their true proportions.",
  kinshu: "The world's money, down to the coins.",
  kuni: "Countries and their regions, in English and Japanese.",
  bushu: "Find a kanji by its parts.",
  jisho: "Look up a Japanese word by sound or by sight.",
  kotoba: "Word lists and rules for word games.",
  "hako-devices": "Computers and consoles, drawn to scale.",
  "kamon-crests": "Japanese family crests, drawn from their geometry.",
  "koyomi-calendars": "Calendar pages that turn, day by day.",
  asanova: "Space-age letters in English and Japanese.",
  "kamon-font": "Japanese family crests you can type.",
  "michroma-jp": "Wide letters for ships and planets.",
  "moji-editor": "Draw a font from its lines.",
  "dougu-sports": "The ball, the gear and the trophy of every sport.",
  "kyogijo-stadiums": "Sports fields, drawn to scale.",
  "meigen-sports": "What they said, and what happened on this day.",
  "senshu-jerseys": "Sports jerseys, front and back.",
  "taisen-brackets": "A list of matches in, a tournament bracket out.",
  "tatemono-towers": "Real towers and buildings, to scale.",
  "fune-ships": "Real ships in 3D, from liners to rocket landing ships.",
  "hito-people": "People who move, look and live.",
  "ikimono-animals": "Animals in 3D, each with its own way of moving.",
  "tsumiki-bricks": "Animals, houses and pictures, built from toy bricks.",
  "chikyu-earth": "A globe that turns at the Earth's real speed.",
  "hoshi-stars": "Every star you can see without a telescope.",
  "uchusen-rockets": "Rockets you can turn and take apart.",
  "wakusei-planets": "The Sun, the planets and their moons, as they really turn.",
  domino: "Dominoes and Mexican Train, at one table.",
  gunjin: "Hidden ranks, passed across one device.",
  narabe: "From gomoku to Go, on one board.",
  sugoroku: "Backgammon, with the doubling cube.",
  tenka: "Conquer the world, two to six players.",
  "fuda-cards": "Collectible cards with real thickness and foil.",
  hitotsu: "Match the colour, empty your hand.",
  jarajara: "Mahjong tiles to draw, stack and match.",
  kumimoji: "A fast crossword race, in English and kana.",
  toranpu: "A deck of cards, and someone to play against.",
  houseki: "Match the gems, watch them fall.",
  jirai: "Minesweeper you never have to guess.",
  karakuri: "Eight quick puzzles: pull, cut, slide and pour.",
  kazu: "Sudoku and its number-puzzle cousins.",
  kyuubu: "Twist a cube, from 2×2 to 7×7.",
  meikyuu: "Mazes in squares, hexagons, triangles and circles.",
  suido: "Turn the pipes until the water arrives.",
  tobiishi: "Jump the pegs until one is left.",
  tsunagi: "Connect the pairs. There is only one way.",
  tane: "Random numbers that come out the same everywhere.",
};

/**
 * One line about each package, for the tooltips in the footer: lower case, no full stop, and no numbers that can go
 * out of date. It is separate from FAMILY so that packages' tests can still match a member's whole row.
 */
export const FAMILY_PITCH = {
  korokoro: "dice with notation, exact odds, real sounds and the dice of many games",
  kyuubu: "a twisty cube puzzle for the browser, 2×2 to 7×7, with record solves to replay",
  hitotsu: "a shedding game with coloured cards for two to eight players, with common house rules",
  toranpu: "a deck of playing cards, card games with computer players, and solitaire games",
  tane: "seeded random numbers and daily seeds, the same in every browser and on every server",
  narabe: "one rules engine for abstract board games, from gomoku and Reversi to Go and checkers",
  tenka: "a world conquest game for two to six players, on a map of the real world",
  kumimoji: "a fast crossword tile game in English and Japanese kana",
  tsunagi: "a connect-the-pairs line puzzle in which every level has exactly one solution",
  jarajara: "mahjong tiles as SVG, stacked layouts, and the tile-matching solitaire Awase",
  suido: "a pipe-connecting puzzle: turn the pieces until the water reaches every drain",
  domino: "dominoes and Mexican Train",
  kotoba: "word lists and word-game rules in English, French, German and Japanese",
  sugoroku: "backgammon and its variants, with the doubling cube and match play",
  kazu: "grid number puzzles: Sudoku and its variants, Futoshiki and Skyscrapers",
  meikyuu: "mazes on square, hexagonal, triangular and circular grids, generated from a seed and solved with a finger or the mouse",
  hikidashi: "small tools for Japanese text: era dates, kanji numerals, readings and sentence difficulty",
  "chikyu-earth": "a line-drawn globe that rotates at the Earth's real speed, with an optional realistic view from space and markers for any place",
  chizu: "maps of the world and of countries' regions, in English and Japanese, with a quiz and callouts",
  "hako-devices": "line drawings and 3D views of computers, phones, consoles and NAS boxes, based on published dimensions",
  "hoshi-stars": "the stars you can see without a telescope, with names, colours and distances, the constellations with their lines and boundaries, and the Messier objects, drawn on any of seven sky maps",
  bushu: "find a kanji by the parts it is made of",
  tobiishi: "peg solitaire with nine boards and seeded, solvable challenges",
  jirai: "minesweeper on shaped grids with verified no-guess boards",
  gunjin: "five strategy games with hidden ranks, played by passing one device",
  karakuri: "eight hyper-casual puzzle games, some of them physics: draw a shield, pull pins, cut ropes, slide blocks, pour tubes",
  houseki: "gem and stone matching puzzles: falling triplets, stone collapse, colour chains and gem swap",
  "address-plus": "parse, check and format postal addresses of the United States, Canada, Japan and other countries",
  "hata": "country and regional flags as SVG, at their true proportions and keyed by ISO code",
  "kuni": "countries and their regions, with ISO codes and names in English and Japanese",
  "kinshu": "the world's currencies: names, symbols, coins and notes, where each is used, and daily exchange rates",
  "kamon-crests": "Japanese family crests as SVG, drawn from their geometric construction, searchable by part, with an animation of the construction",
  "kirimoji": "Japanese text split into words, with readings, dictionary forms, parts of speech and furigana, from a 1.5 MB download",
  korasiku: "every place where any of thousands of names or terms appears in a text, also when a term is misspelled",
  ludishtein: "the closest word in a long list, in microseconds, with near-duplicates, similarity scores and differences between two strings",
  "nanori": "Japanese names for test data, weighted by real frequency",
  "asanova": "a single-case display font in two weights for Latin letters, hiragana and katakana, inspired by NASA's 1975 lettering",
  darekana: "Japanese family names, their readings, characters, crests and historical bearers",
  dokokana: "Japanese name search: finds a name however it is typed, in kanji, kana or Latin letters, also half typed or misspelled",
  "dotastra": "a sci-fi font imagined in childhood, inspired by V, Star Wars and Star Trek, and brought to life after Asanova and Microma JP. Most characters take two to four strokes, and the numbers and kana follow patterns you can memorize",
  "kamon-font": "Japanese family crests as an installable font and small web fonts, with a search and a builder",
  "michroma-jp": "a wide display font with Latin letters, hiragana and katakana, for ship names, hull markings and planet labels",
  "moji-editor": "an open-source glyph editor for fonts drawn from code: drag the lines and curves of a letter, compare drafts and make comparison sheets",
  "uchusen-rockets": "rockets drawn from sourced dimensions, as line drawings and 3D views that you can rotate and take apart, with a check that the parts of a rocket fit together",
  "wakusei-planets": "the Sun, the planets and their moons, as line drawings, shaded drawings and painted surface maps, with their real sizes, tilt and rotation",
  "rest-in-pieces": "seeded test data and REST APIs for frontend development, with simulated latency and errors",
  "sumilabu-client": "a client for the SumiLabu ticket board and telemetry, with typed calls, a sender whose errors never stop your program, and the sumilabu-task command",
  "kyogijo-stadiums": "sports fields, rinks, courts and ballparks drawn to scale as SVG, with the teams and the score on them",
  "taisen-brackets": "tournament brackets for any sport, drawn as SVG from a list of matches",
  "tatemono-towers": "real towers, monuments and buildings in metres, each as a 3D model and a drawing to scale, compared beside a person, with the source of every shape and height",
  "fune-ships": "ships as 3D models in metres: cruise liners, the Titanic, a ferry, rocket landing ships and recovery ships, with the source of every figure",
  "hito-people": "moving 3D people for three.js: visitors, crowds, swimmers and scuba divers of every age, each with a face, clothes and habits of their own",
  "ikimono-animals": "animals as 3D models for three.js, from fish and whales to birds and pets, each with its own way of moving",
  "tsumiki-bricks": "toy bricks for three.js: animals with joints, houses, trees and boats, and any picture or clock drawn in bricks",
  "dougu-sports": "sports emblems as SVG: trophies, medals, crests, and the ball and gear of every sport, with optional 3D rotation",
  "senshu-jerseys": "sports jerseys, sweaters, kits, caps, helmets and retired-number banners as SVG, front and back, with optional 2.5D rotation",
  "fuda-cards": "frames for collectible cards, with real thickness, foil, stacks, wear and a binder, as two web components",
  jisho: "Japanese words, looked up by reading or written form, and the grades, JLPT levels, readings and look-alike pairs of 2,999 kanji",
  "meigen-sports": "sports quotations and on-this-day history",
  "koyomi-calendars": "calendar-page icons and full months as SVG, in light and dark, with a page that turns from one day to the next",
};

/** Japanese pitches for the new geography and developer members; awaiting native review. */
export const FAMILY_PITCH_JA = {
  "address-plus": "アメリカ、カナダ、日本など、各国の住所を解析・検証・整形",
  "hako-devices": "公開された寸法から、コンピューター、スマートフォン、ゲーム機、NASの線画と3Dビューを描きます",
  "hoshi-stars": "肉眼で見える星の名前・色・距離、星座の線と境界、メシエ天体を収録。7種類の星図で描けます",
  "hata": "国と行政区画の旗を、実際の縦横比のSVGで収録。ISOコードで引けます",
  "kuni": "世界の国と行政区画を、ISOコードと英語・日本語の名称つきで収録",
  "kinshu": "世界の通貨を、名前・記号・硬貨・紙幣・使われている国と、毎日の為替レートつきで収録",
  "asanova": "欧文（大文字のみ）、ひらがな、カタカナがそろった見出し用書体で、太さは2種類あります。NASAの1975年の文字デザインをヒントにしています",
  darekana: "日本の名字の読み方、漢字の意味、家紋、歴史上の人物を調べます",
  dokokana: "漢字、かな、ローマ字のどれで入力しても、日本人の名前を見つけます。入力の途中でも、打ち間違いがあっても見つかります",
  "dotastra": "『V』『スター・ウォーズ』『スター・トレック』に影響を受けて子どものころに考え、Asanova と Microma JP のあとに形にした、SF風のフォントです。ほとんどの文字は2〜4画で、数字やかなには覚えやすい決まりがあります",
  "kamon-font": "日本の家紋を収録したフォントです。パソコンにインストールでき、ウェブ用の小さなフォントもあります。検索と、家紋を並べるツールも付いています",
  "michroma-jp": "欧文、ひらがな、カタカナがそろった横長の見出し用書体で、船名や船体の文字、惑星名に使えます",
  "moji-editor": "コードで描くフォントのための、オープンソースのエディターです。文字の線や曲線をドラッグして直したり、下書きを比べたり、比較用の画像を作ったりできます",
  "kamon-crests": "日本の家紋を、割付から描いたSVGで収録。構成部品で検索でき、作図の過程をアニメーションで見られます",
  "kirimoji": "日本語の文章を単語に分け、読み、辞書形、品詞を調べます。ふりがなとローマ字も出せます。ダウンロードは1.5 MBです",
  korasiku: "何千もの名前や用語が文章のどこに出てくるかを、打ち間違いも含めてまとめて見つけます",
  ludishtein: "長いリストから、いちばん近い単語を数マイクロ秒で探します。重複チェック、類似度のスコア、二つの文字列の違いの表示もできます",
  "nanori": "テストデータ用の日本人の名前を、実在する名前から作ります。よくある名前ほど出やすくなっています。読み・ローマ字・生まれた時代つきで、名前を扱うのに便利な関数もあります",
  "uchusen-rockets": "出典つきの寸法をもとに、ロケットを線画と3Dで描きます。回したり分解したりでき、部品どうしがきちんと組み合うかも確かめられます",
  "wakusei-planets": "太陽・惑星・衛星を、線画・陰影つきの絵・表面の地図で描きます。実際の大きさ・傾き・自転つき",
  "rest-in-pieces": "フロントエンド開発向けの、シード値で再現できるテストデータとREST API（遅延・エラーの再現つき）",
  "sumilabu-client": "SumiLabuのチケットボードとテレメトリー用のクライアントです。型の付いた呼び出し、失敗しても呼び出し元を止めない送信機能、sumilabu-taskコマンドがあります",
  "fuda-cards": "コレクション用のカード枠。実物のような厚み、箔押し、カードの山、使い込んだ傷み、バインダーを、2つのWebコンポーネントで再現します",
  jisho: "日本語の単語を読みや表記から引け、2,999字の漢字の学年、JLPTレベル、読み、形の似た漢字の組も収録",
  "tatemono-towers": "実在の塔、モニュメント、建物を、メートル単位の3Dモデルと縮尺どおりの図で収録。人と並べて大きさを比べられ、形と高さの出典も分かります",
  "fune-ships": "大型客船、タイタニック、フェリー、ロケット着地船、回収船を、メートル単位の3Dモデルで収録。数値にはすべて出典があります",
  "hito-people": "three.js で動く3Dの人たち。来館者、群衆、泳ぐ人、スキューバダイバーなど、年齢も顔も服装もしぐさも、一人ひとり違います",
  "ikimono-animals": "three.js で使える3Dの生き物。魚やクジラから鳥、ペットまで、それぞれの動き方をします",
  "tsumiki-bricks": "three.js で使えるおもちゃのブロック。関節の動く動物、家、木、船のほか、好きな絵や時計もブロックで描けます",
};

/**
 * TABLE CLOTH COLOURS, the same five that itsutsu.com's boards offer: green (the family's own,
 * and the default), blue, red, black, and wood. Each has the felt colour, its deep edge colour and the ink
 * colour for text on it. The user picks one with the patches in any demo's header (`familyCloth`). It is kept in the address
 * (`?cloth=`) and on this device for every demo of the family, since they are one site.
 */
export const FAMILY_CLOTHS = {
  green: { felt: "#2f5d4a", deep: "#1f4135", ink: "#f3efe4" },
  blue: { felt: "#2865a6", deep: "#1a4677", ink: "#f3efe4" },
  red: { felt: "#a3342e", deep: "#7a231f", ink: "#f3efe4" },
  black: { felt: "#2f3236", deep: "#1b1d20", ink: "#ece8dc" },
  wood: { felt: "#e2ba7a", deep: "#c4954f", ink: "#2b1d0e" },
};

/** FAMILY_SLOGAN in Japanese. */
export const FAMILY_SLOGAN_JA = {
  domino: "ドミノとメキシカントレインを、ひとつのテーブルで。",
  gunjin: "駒を伏せて勝負。1台の端末を回して遊ぼう。",
  hitotsu: "色を合わせて、手札をなくそう。",
  houseki: "宝石をそろえて、どんどん消そう。",
  jarajara: "麻雀牌を描いて、積んで、そろえよう。",
  jirai: "運に頼らず解けるマインスイーパー。",
  karakuri: "引く、切る、滑らせる、注ぐ。8つのミニパズル。",
  kazu: "ナンプレと、その仲間の数字パズル。",
  korokoro: "本物のようなダイスと、出目ごとの確率。",
  kumimoji: "英語でもかなでも遊べる、スピード勝負のクロスワード。",
  kyuubu: "2×2から7×7まで、キューブを回そう。",
  meikyuu: "四角、六角、三角、円形の迷路。",
  narabe: "五目並べから囲碁まで、ひとつの盤で。",
  sugoroku: "ダブリングキューブも使えるバックギャモン。",
  suido: "水が届くまで、パイプを回そう。",
  tenka: "2人から6人で、世界を取り合おう。",
  tobiishi: "最後の1本になるまで、ペグを跳び越えよう。",
  toranpu: "トランプひと組と、遊び相手。",
  tsunagi: "同じ印どうしをつなごう。答えはひとつだけ。",
  chizu: "世界の地図を、国ごとに。",
  "dougu-sports": "スポーツごとのボール、用具、トロフィー。",
  "fuda-cards": "厚みも箔の輝きもあるコレクションカード。",
  "hako-devices": "パソコンやゲーム機を、縮尺どおりの図で。",
  hata: "世界の国旗を、正しい縦横比で。",
  "kamon-crests": "図形を組み合わせて描いた、日本の家紋。",
  "koyomi-calendars": "一日ずつめくれるカレンダー。",
  "kyogijo-stadiums": "競技場を、縮尺どおりの図で。",
  "senshu-jerseys": "スポーツのユニフォームを、前からも後ろからも。",
  "taisen-brackets": "試合の一覧から、トーナメント表を。",
  "tatemono-towers": "実在の塔や建物を、同じ縮尺で。",
  "fune-ships": "客船からロケット着地船まで、本物の船を3Dで。",
  "hito-people": "歩いて、眺めて、生きている人たち。",
  "ikimono-animals": "それぞれの動き方をする、3Dの生き物。",
  "tsumiki-bricks": "動物も家も絵も、ブロックで。",
  bushu: "部品から漢字を探そう。",
  darekana: "この名字を名乗るのは、だれかな？",
  jisho: "読みからも表記からも引ける日本語辞書。",
  kinshu: "世界のお金を、小さな硬貨まで。",
  kotoba: "言葉遊びのための単語リストとルール。",
  kuni: "世界の国と地域を、英語と日本語で。",
  "meigen-sports": "スポーツの名言と、今日は何の日。",
  nanori: "よくある名前ほどよく出る、テスト用の日本人名。",
  "address-plus": "住所を項目に分けて、チェック。",
  dokokana: "どう入力しても見つかる、日本の名前。",
  hikidashi: "ふだんの日本語に役立つ、小さな道具。",
  kirimoji: "日本語の文を、読みがな付きの単語に。",
  korasiku: "どんな文章からも、何千もの名前を発見。",
  ludishtein: "長いリストでも、あいまい検索が一瞬で。",
  "rest-in-pieces": "遅延もエラーも思いのままの、練習用API。",
  "sumilabu-client": "自分のコードから使える、チケットボード。",
  tane: "どこで動かしても、同じ乱数。",
  asanova: "宇宙時代の文字を、英語と日本語で。",
  dotastra: "棒と点だけでできた、宇宙時代の文字。",
  "kamon-font": "キーボードで打てる日本の家紋。",
  "michroma-jp": "宇宙船や惑星に似合う、横長の文字。",
  "moji-editor": "線からフォントを描こう。",
  "chikyu-earth": "本物の地球と同じ速さで回る地球儀。",
  "hoshi-stars": "望遠鏡なしで見える、すべての星。",
  "uchusen-rockets": "回して、分解できるロケット。",
  "wakusei-planets": "本物どおりに回る、太陽と惑星と衛星。",
};

/** The tabs of each kind's sites, in order. "more" lists the rest of the kind and "use" (or a font's "download") holds the install line, the embed code and the links. */
export const FAMILY_TABS = {
  games: ["play", "how", "more", "use"],
  drawings: ["browse", "quiz", "more", "use"],
  lookups: ["lookup", "browse", "works", "more", "use"],
  text: ["try", "works", "compare", "more", "use"],
  developer: ["try", "examples", "more", "use"],
  fonts: ["type", "letters", "more", "download"],
  space: ["more", "use"],
};

/** The tabs a site may leave out. Any other tab of its kind without content is an error. */
export const FAMILY_TABS_OPTIONAL = ["compare", "quiz"];

/** The tab names, in English and Japanese. The name of "more" is its group's `more`. */
export const FAMILY_TAB_NAMES = {
  play: { en: "Play", ja: "遊ぶ" },
  how: { en: "How to play", ja: "遊び方" },
  browse: { en: "Browse", ja: "一覧" },
  quiz: { en: "Quiz", ja: "クイズ" },
  lookup: { en: "Look up", ja: "調べる" },
  works: { en: "How it works", ja: "しくみ" },
  try: { en: "Try it", ja: "試す" },
  compare: { en: "Compare", ja: "比べる" },
  examples: { en: "Examples", ja: "使用例" },
  type: { en: "Type", ja: "入力して試す" },
  letters: { en: "All letters", ja: "文字一覧" },
  download: { en: "Download", ja: "ダウンロード" },
  use: { en: "Use it", ja: "導入方法" },
};

/** The built-in text of the shared header and footer, in both languages. A page's own table overrides it. */
export const FAMILY_WORDS = {
  en: { family: "The family:", licence: "MIT", app: "An app that runs on your own computer", menu_language: "Language", menu_theme: "Theme", help: "Help", helpTip: "Show a short explanation under each option", cloth: "Table colour", cloth_green: "Green", cloth_blue: "Blue", cloth_red: "Red", cloth_black: "Black", cloth_wood: "Wood", ...Object.fromEntries(FAMILY_GROUPS.map((group) => [`family_${group.id}`, group.en])) },
  ja: { family: "ファミリー：", licence: "MIT", app: "自分のパソコンで動くアプリです", menu_language: "言語", menu_theme: "テーマ", help: "説明", helpTip: "各項目の下に、その使い方を短く表示します", cloth: "テーブルの色", cloth_green: "緑", cloth_blue: "青", cloth_red: "赤", cloth_black: "黒", cloth_wood: "木目", ...Object.fromEntries(FAMILY_GROUPS.map((group) => [`family_${group.id}`, group.ja])) },
};

const onNpmNow = (id) => !FAMILY_NOT_ON_NPM.includes(id);
const escapeHtml = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const member = (id) => {
  const found = FAMILY.find((one) => one.id === id);
  if (found === undefined) throw new Error(`${id} is not in the family`);
  return found;
};
export const familyRepo = (id) => member(id).repo ?? `https://github.com/${OWNER}/${id}`;
const repo = familyRepo;
export const familySite = (id) => member(id).site ?? `https://${OWNER}.github.io/${id}/`;
const site = familySite;
const npm = (id) => `https://www.npmjs.com/package/@${OWNER}/${id}`;

/** The lines of <head> every site shares: charset, viewport, title, description, theme colour, Open Graph. The page adds its icon and its stylesheets. */
export function familyHead({ id, title, description, ogTitle, ogDescription }) {
  member(id);
  return [
    `<meta charset="utf-8" />`,
    `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />`,
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<meta name="theme-color" content="#2f5d4a" />`,
    `<meta property="og:title" content="${escapeHtml(ogTitle ?? title)}" />`,
    `<meta property="og:description" content="${escapeHtml(ogDescription ?? description)}" />`,
  ].join("\n    ");
}

/** A header link's path without the query or hash, so `docs/index.html` is not the same page as `index.html`. */
const linkPath = (href) => String(href).split("?")[0].split("#")[0].replace(/^\.\//, "");

/** Whether this link is for the current page: its href, or a file listed in `also` (a constellation page counts as the Constellations link). */
const linkIsCurrent = (link, current) => current !== "" && (linkPath(link.href) === current || (Array.isArray(link.also) && link.also.includes(current)));

/**
 * One header pill. The current page's pill gets `aria-current="page"`, which the stylesheet styles like a pressed button.
 * @param { { href: string, say: string, also?: readonly string[] } } link
 * @param { string } current
 */
const headerAnchor = (link, current) => `<a href="${escapeHtml(link.href)}" data-say="${escapeHtml(link.say)}"${linkIsCurrent(link, current) ? ` aria-current="page"` : ""}></a>`;

/** One labelled row of the Menu: a small label (data-say) and the control beside it. */
const menuRow = (say, control) => `<div class="fam-menu-row"><span class="fam-menu-label" data-say="${say}"></span>${control}</div>`;

/**
 * The header: the name with its kana, the slogan (data-say="slogan", from FAMILY_SLOGAN), the pitch (data-say="pitch"), a line on the name
 * (data-say="name", and a link to the README's "The name", data-say="nameLink"), the page links, the kazoku-ui language picker (a globe and the
 * current code) and the one Menu (kazoku-ui's `<kazoku-menu which="menu">`) that holds the page's settings: the cloth
 * patches, the kazoku-ui theme switch, each on a labelled row, then the Help switch and the GitHub and npm pills.
 * The cloth patches show on a game's page, and on any other page that has a `.fam-felt` for them to colour; family.css hides them elsewhere.
 * The page imports the `define` modules of the menu, the language picker and the theme switch from kazoku-ui.
 * `links` adds pills before the Menu: [{ href, say, group?, also? }]. `say` is a key in the page's words.
 * On a phone the links are at the top of the Menu instead, which has a copy of each; the language and the Menu share the name's row.
 * `group: "resources"` puts that link in kazoku-ui's Resources menu (`<kazoku-menu which="resources">`); the menu's button is the current page when one of its links is.
 * `current` is the file being built (`kids.html`, `constellation.html`, `docs/index.html`).
 * `settings` adds a row of the package's own to the Menu's settings, between the cloth patches and the theme switch: [{ say, html }], where `say` is a
 * key in the page's words (the row's label) and `html` is the control, which the page wires itself.
 * @param { { id: string, links?: ReadonlyArray<{ href: string, say: string, group?: string, also?: readonly string[] }>, current?: string, settings?: ReadonlyArray<{ say: string, html: string }> } } options
 * @returns { string } The header's HTML.
 */
export function familyHeader({ id, links = [], current = "", settings = [] }) {
  const slogan = FAMILY_SLOGAN[id];
  if (!slogan) throw new Error(`${id} has no slogan: add one to FAMILY_SLOGAN`);
  const { name, kana } = member(id);
  const onNpm = onNpmNow(id);
  const resources = links.filter((link) => link.group === "resources");
  const resourceOn = resources.some((link) => linkIsCurrent(link, current));
  let menuPlaced = false;
  const pills = [];
  for (const link of links) {
    if (link.group === "resources") {
      if (!menuPlaced) {
        pills.push(`<kazoku-menu which="resources"${resourceOn ? ` aria-current="page"` : ""}>${resources.map((one) => headerAnchor(one, current)).join("")}</kazoku-menu>`);
        menuPlaced = true;
      }
      continue;
    }
    pills.push(headerAnchor(link, current));
  }
  const cloth = `<div class="cloth" role="radiogroup" data-say-label="cloth" style="display:inline-flex;flex-wrap:wrap;gap:0;align-items:center">${Object.entries(FAMILY_CLOTHS)
    .map(([name, cloth]) => `<button type="button" role="radio" data-cloth="${name}" data-say-label="cloth_${name}" style="width:44px;height:44px;min-width:44px;padding:8px;border:0;border-radius:12px;cursor:pointer;background:radial-gradient(120% 90% at 30% 20%, ${cloth.felt} 0%, ${cloth.deep} 100%) content-box;box-shadow:inset 0 0 0 8px transparent"></button>`)
    .join("")}</div>`;
  return `<header>
        <div class="intro">
          <h1>${name} <span lang="ja">${kana}</span></h1>
          <p class="slogan"${both(slogan, FAMILY_SLOGAN_JA[id])}</p>
          <p data-say="pitch"></p>
          <p class="name"><span data-say="name"></span> <a href="${repo(id)}#the-name" data-say="nameLink"></a></p>
        </div>
        <nav>
${pills.map((pill) => `          ${pill}\n`).join("")}          <kazoku-language-picker languages="en ja" address storage="${id}.page.lang"></kazoku-language-picker>
          <kazoku-menu which="menu" class="fam-menu">
${links.length === 0 ? "" : `            <div class="fam-menu-row fam-menu-pages">${links.map((link) => headerAnchor(link, current)).join("")}</div>\n`}            <div class="fam-menu-row fam-menu-cloth"${groupOf(id).id === "games" ? " data-table" : ""}><span class="fam-menu-label" data-say="cloth"></span>${cloth}</div>
${settings.map((row) => `            ${menuRow(escapeHtml(row.say), row.html)}\n`).join("")}            ${menuRow("menu_theme", `<kazoku-theme-switch address storage="johnmorrisdotca.theme"></kazoku-theme-switch>`)}
            <div class="fam-menu-row fam-menu-links"><button type="button" class="fam-button" data-help-switch aria-pressed="false" data-say="help" data-say-title="helpTip" style="min-width:68px"></button><a href="${repo(id)}">GitHub</a>${onNpm ? `<a href="${npm(id)}">npm</a>` : ""}</div>
          </kazoku-menu>
        </nav>
      </header>`;
}

/** The line shown only in Japanese: saying that the Japanese has not yet been reviewed by a native speaker, and how to correct it. */
export function familyUnreviewed({ id }) {
  member(id);
  return `<p class="unreviewed" id="unreviewed" lang="ja" hidden>この日本語は、まだ日本語を母語とする方の確認を受けていません。<a href="${repo(id)}/issues/new?template=fix-a-translation.md">訂正を歓迎します</a>。</p>`;
}

/** Attributes for text that follows the page's language, with the English text inside. FAMILY_SCRIPT switches it. */
const both = (en, ja) => (ja === undefined || ja === en ? `>${escapeHtml(en)}` : ` data-text-en="${escapeHtml(en)}" data-text-ja="${escapeHtml(ja)}">${escapeHtml(en)}`);

const groupOf = (id) => {
  const group = FAMILY_GROUPS.find((one) => one.members.includes(id));
  if (group === undefined) throw new Error(`${id} is in no group: add it to FAMILY_GROUPS`);
  return group;
};

/** The "more" tab: every package of this one's kind, each with its picture, name and slogan. The pictures load only when the tab opens. `cards` is the folder they are in. */
export function familyMore({ id, cards = `https://${OWNER}.github.io/kazoku-ui/cards/` }) {
  const group = groupOf(id);
  const card = (memberId) => {
    const one = member(memberId);
    return `<li><a href="${site(one.id)}"${one.id === id ? ` aria-current="page"` : ""}><img src="${cards}${group.id === "space" ? "wide/" : ""}${one.id}.webp" alt="" loading="lazy" decoding="async"><strong>${escapeHtml(one.name)}</strong> <span class="kana" lang="ja">${one.kana}</span><span class="says"${both(FAMILY_SLOGAN[one.id], FAMILY_SLOGAN_JA[one.id])}</span></a></li>`;
  };
  const list = (members) => `<ul class="fam-kin" data-kind="${group.id}">${members.map(card).join("")}</ul>`;
  if (group.sections === undefined) return list(group.members);
  return group.sections.map((section) => `<h2${both(section.en, section.ja)}</h2>\n${list(section.members)}`).join("\n");
}

/** The "use" tab: the install line, `html` (the package's embed panel and code examples), and the links to its guides, API reference, repository and npm page. The install line and links come first, or where `html` has `<!--family:install-->`: a font's files go above them. */
export function familyUse({ id, html = "", docs = "docs/index.html", api }) {
  const app = FAMILY_APPS.includes(id);
  const command = `${app ? "npx" : "npm install"} @${OWNER}/${id}`;
  const install = onNpmNow(id)
    ? `<h2${app ? both("Start it", "起動方法") : both("Install", "インストール")}</h2>\n${app ? `<p${both(`${FAMILY_WORDS.en.app}.`, `${FAMILY_WORDS.ja.app}。`)}</p>\n` : ""}<p class="fam-install"><code>${command}</code><button type="button" class="fam-button" data-family-copy="${command}"${both("Copy", "コピー")}</button></p>`
    : `<p${both("Not on npm yet.", "npm ではまだ公開していません。")}</p>`;
  const links = [
    ...(docs === null ? [] : [`<a class="fam-button" href="${docs}"${both("Guides", "ガイド")}</a>`]),
    ...(api === undefined ? [] : [`<a class="fam-button" href="${api}"${both("API reference", "APIリファレンス（英語）")}</a>`]),
    `<a class="fam-button" href="${repo(id)}">GitHub</a>`,
    ...(onNpmNow(id) ? [`<a class="fam-button" href="${npm(id)}">npm</a>`] : []),
  ];
  const block = `${install}\n<p class="fam-actions">${links.join("")}</p>`;
  return html.includes("<!--family:install-->") ? html.replace("<!--family:install-->", () => block) : `${block}\n${html}`;
}

/**
 * The page's tabs and their content, in the order of its kind (FAMILY_TABS). `panels` has the HTML of each tab, by tab id; "more" is written here if it is not given.
 * `own` adds the site's own views before "more": [{ id, en, ja }], each with its panel. Each tab has its own address: #how, or with `paths` a page of its own, how/ (familyTabPages writes them).
 */
export function familyTabs({ id, panels, own = [], cards, paths = false }) {
  const group = groupOf(id);
  const kind = FAMILY_TABS[group.id];
  const content = { more: familyMore({ id, cards }), ...panels };
  const names = { ...FAMILY_TAB_NAMES, more: group.more, ...Object.fromEntries(own.map((tab) => [tab.id, tab])) };
  const order = [...kind.slice(0, kind.indexOf("more")), ...own.map((tab) => tab.id), ...kind.slice(kind.indexOf("more"))];
  const lacking = order.filter((tab) => !content[tab]?.trim() && !FAMILY_TABS_OPTIONAL.includes(tab));
  if (lacking.length > 0) throw new Error(`${id} has nothing for its ${lacking.map((tab) => `"${names[tab].en}"`).join(", ")} tab: every ${group.en} site has it`);
  const stray = Object.keys(content).filter((tab) => !order.includes(tab));
  if (stray.length > 0) throw new Error(`${id} has content for "${stray.join(", ")}", which is not a tab of a ${group.en} site`);
  const shown = order.filter((tab) => content[tab]?.trim());
  // The games' four tabs fit a phone; the other kinds' names are longer, so there the tab with the rest of the kind says "More".
  const label = (tab) => (tab === "more" && group.id !== "games" ? `><span class="fam-long"${both(names[tab].en, names[tab].ja)}</span><span class="fam-short"${both("More", "その他")}</span>` : both(names[tab].en, names[tab].ja));
  const bar = shown.map((tab, index) => `<a role="tab" id="tab-${tab}" href="${!paths ? `#${tab}` : index === 0 ? "./" : `${tab}/`}" aria-controls="${tab}" aria-selected="${index === 0}"${index === 0 ? "" : ` tabindex="-1"`}${label(tab)}</a>`).join("");
  const bodies = shown.map((tab, index) => `<section class="fam-page" role="tabpanel" id="${tab}" aria-labelledby="tab-${tab}"${index === 0 ? "" : " hidden"}>\n${content[tab]}\n</section>`).join("\n");
  return `<div class="fam-site" data-family-tabs${paths ? `="paths"` : ""}>
<div class="fam-tabs" role="tablist">${bar}</div>
${bodies}
</div>`;
}

/**
 * The page with its tabs written in. The page's source holds each tab's content between `<!--family:tabs-->` and `<!--/family:tabs-->`, after a line that names the tab:
 * `<!--tab:play-->`. The content of "use" goes under the install line and links that every package has. `docs` and `api` are the addresses of the guides and the API reference; a site without guides passes `docs: null`.
 * With `paths`, the page also gets a <base>, so that its links and files still resolve when the address has moved to how/.
 */
export function withFamilyTabs(html, { id, own, cards, docs, api, paths = false }) {
  const found = /<!--family:tabs-->([\s\S]*?)<!--\/family:tabs-->/.exec(html);
  if (found === null) throw new Error(`${id}'s page has no <!--family:tabs--> … <!--/family:tabs-->`);
  const parts = found[1].split(/<!--tab:([\w-]+)-->/);
  if (parts[0].trim() !== "") throw new Error(`${id}'s page has content before its first tab`);
  const panels = {};
  for (let at = 1; at < parts.length; at += 2) panels[parts[at]] = parts[at + 1].trim();
  for (const tab of ["use", "download"]) if (FAMILY_TABS[groupOf(id).id].includes(tab)) panels[tab] = familyUse({ id, html: panels[tab], docs, api });
  const page = html.replace(found[0], () => familyTabs({ id, panels, own, cards, paths }));
  if (!paths) return page;
  if (!/<head>(?:(?!<base\b)[\s\S])*?<\/head>/.test(page)) throw new Error(`${id}'s page needs a <head> without a <base> of its own, for tabs with paths`);
  return page.replace("<head>", `<head>\n    <base href="./" />`);
}

/**
 * The pages of a site whose tabs have paths, from its finished front page (withFamilyTabs with `paths`): [{ tab, path, html }], one for each tab but the first.
 * Write each at `path` + "index.html" in the built site, before the site map. Each page opens on its own tab and has its own title.
 */
export function familyTabPages(html) {
  if (!html.includes(`data-family-tabs="paths"`)) throw new Error("the page's tabs have no paths: pass paths: true to withFamilyTabs");
  if (!html.includes(`<base href="./" />`)) throw new Error("the page has no <base href=\"./\" />");
  const tabs = [...html.matchAll(/<a role="tab" id="tab-([\w-]+)"[^>]*>(?:<span class="fam-long"[^>]*>)?([^<]+)</g)].map(([, id, name]) => ({ id, name }));
  return tabs.slice(1).map(({ id: tab, name }) => ({
    tab,
    path: `${tab}/`,
    html: html
      .replace(`<base href="./" />`, `<base href="../" />`)
      .replace(/<title>/, () => `<title>${name} · `)
      .replace(/(<meta property="og:title" content=")/, (start) => `${start}${name} · `)
      .replace(/(<a role="tab" id="tab-([\w-]+)"[^>]*?) aria-selected="(?:true|false)"(?: tabindex="-1")?/g, (_all, start, id) => `${start} aria-selected="${id === tab}"${id === tab ? "" : ` tabindex="-1"`}`)
      .replace(/(<section class="fam-page" role="tabpanel" id="([\w-]+)" aria-labelledby="[^"]*")(?: hidden)?>/g, (_all, start, id) => `${start}${id === tab ? "" : " hidden"}>`),
  }));
}

/** The pictures over each kind in the footer, in the footer's order: the games have two, over their two columns of names. */
const FOOTER_PICTURES = { games: ["narabe", "kyuubu"], drawings: ["hata"], lookups: ["jisho"], text: ["hikidashi"], fonts: ["dotastra"], space: ["wakusei-planets"], developer: ["tane"] };

/**
 * The footer: the package's name and note, its credits, every package by kind with this one marked, and the licence.
 * `credits` and `creditsJa` are the credit line; `creditsHref` is the page that lists the data and credits. `cards` is the folder the pictures are in.
 */
export function familyFooter({ id, credits, creditsJa, creditsHref, cards = `https://${OWNER}.github.io/kazoku-ui/cards/` }) {
  if (!credits?.trim() && !creditsHref) throw new Error(`${id}'s footer has no credits: pass credits, creditsHref or both`);
  const { name, kana, licence, mark = [kana] } = member(id);
  const kinds = Object.entries(FOOTER_PICTURES).map(([kind, pictures]) => {
    const group = FAMILY_GROUPS.find((one) => one.id === kind);
    const here = group.members.includes(id);
    const images = pictures.map((one) => `<img src="${escapeHtml(cards)}${one}.webp" alt="" width="360" height="360" loading="lazy" decoding="async">`).join("");
    const names = group.members.map((one) => `<li><a href="${site(one)}"${one === id ? ` aria-current="page"` : ""}>${escapeHtml(member(one).name)}</a></li>`).join("");
    return `<section data-kind="${kind}"><a class="fam-kind" href="https://${OWNER}.github.io/#${kind}"${here ? ` aria-current="true"` : ""}><span class="fam-pics">${images}</span><span class="fam-stat"><b${both(group.en, group.ja)}</b><span class="fam-count">${group.members.length}${here ? `<em${both("You are here", "現在地")}</em>` : ""}</span></span></a><ul>${names}</ul></section>`;
  }).join("\n            ");
  const file = licence === undefined ? { name: "MIT", file: "LICENSE" } : licence;
  const links = [
    `<a href="${repo(id)}/blob/main/${file.file}"${both(`${file.name} licence`, `${file.name} ライセンス`)}</a>`,
    ...(creditsHref ? [`<a href="${escapeHtml(creditsHref)}"${both("Data and credits", "データとクレジット")}</a>`] : []),
    `<a href="${repo(id)}">GitHub</a>`,
    ...(onNpmNow(id) ? [`<a href="${npm(id)}">npm</a>`] : []),
  ];
  return `<footer class="fam-foot">
        <div class="fam-foot-top">
          <p class="fam-mark" lang="ja" aria-hidden="true" data-size="${Math.max(...mark.map((line) => line.length))}">${mark.map((line) => `<span>${line}</span>`).join("")}</p>
          <div class="fam-lead">
            <p class="fam-one"><span${both(`${name} is one of `, `${name}は、John Morrisが公開する`)}</span><a href="https://${OWNER}.github.io/"${both(`${FAMILY.length} open-source packages`, `${FAMILY.length}のオープンソースパッケージ`)}</a><span${both(" by John Morris.", "のひとつです。")}</span></p>
            <div class="fam-notes"><section><h2${both("About this page", "このページについて")}</h2><p data-say="foot"></p></section>${credits?.trim() ? `<section><h2${both("Credits", "クレジット")}</h2><p${both(credits, creditsJa)}</p></section>` : ""}</div>
          </div>
        </div>
        <nav class="fam-kinds" aria-label="All packages" data-label-en="All packages" data-label-ja="すべてのパッケージ">
            ${kinds}
        </nav>
        <div class="fam-end"><span>© John Morris</span>${links.join("")}</div>
      </footer>`;
}

/**
 * The language chooser, as the source of a classic script that defines `familyLanguage`.
 * The language comes from the address (?lang=ja or ?lang=en), else the choice saved on the device, else the browser's
 * language. `familyLanguage({ id, words, onChange })` fills every [data-say], sets <html lang>,
 * shows the not-yet-reviewed line in Japanese only, and returns { lang, asked, say(), set(lang) }.
 * The user chooses with the header's <kazoku-language-picker>, and its `kazoku-languagechange` event switches the page.
 * `onChange(lang)` runs after each switch, not on the first fill.
 * [data-say-label] sets aria-label, [data-say-placeholder] sets placeholder and [data-say-title] sets title, the same way.
 * Each language switch also re-reads the rows marked for the Help switch (see the top of this file).
 */
export const FAMILY_SCRIPT = `(function familyText() {
  var root = document.documentElement;
  // The shared parts carry both languages, so they follow <html lang> on every page without words of the page's own.
  var say = function () {
    var name = root.lang === "ja" ? "data-text-ja" : "data-text-en";
    document.querySelectorAll("[data-text-en][data-text-ja]").forEach(function (el) { el.textContent = el.getAttribute(name); });
    document.querySelectorAll("[data-label-en][data-label-ja]").forEach(function (el) { el.setAttribute("aria-label", el.getAttribute(root.lang === "ja" ? "data-label-ja" : "data-label-en")); });
    // Links to the guides open them in the page's language: docs/index.html and docs/ja/index.html.
    document.querySelectorAll("header a[href]:not([hreflang]), .fam-page a[href]:not([hreflang])").forEach(function (el) {
      var found = /^((?:\\.{1,2}\\/)*docs\\/)(?:ja\\/)?((?:index\\.html)?(?:[?#].*)?)$/.exec(el.getAttribute("href"));
      if (found !== null) el.setAttribute("href", found[1] + (root.lang === "ja" ? "ja/" : "") + found[2]);
    });
  };
  new MutationObserver(say).observe(root, { attributes: true, attributeFilter: ["lang"] });
  say();
  document.addEventListener("click", function (event) {
    var button = event.target.closest === undefined ? null : event.target.closest("[data-family-copy]");
    if (button === null || !navigator.clipboard) return;
    navigator.clipboard.writeText(button.getAttribute("data-family-copy")).then(function () {
      button.textContent = root.lang === "ja" ? "コピーしました" : "Copied";
      setTimeout(function () { button.textContent = root.lang === "ja" ? "コピー" : "Copy"; }, 1600);
    }, function () { /* The line stays selectable. */ });
  });
})();
(function familyTabs() {
  var box = document.querySelector("[data-family-tabs]");
  if (box === null) return;
  var bar = box.querySelector("[role=tablist]");
  var tabs = Array.prototype.slice.call(bar.querySelectorAll("[role=tab]"));
  var paths = box.getAttribute("data-family-tabs") === "paths";
  // With paths, the tab whose address the page's own begins with: the longest one, so that a page below the first tab's keeps the first.
  // A page that opens something over a tab, at an address of its own, keeps the address beneath it in history.state.under.
  var byPath = function () {
    var under = history.state === null ? undefined : history.state.under;
    var here = typeof under === "string" ? new URL(under, location.href).pathname : location.pathname;
    return tabs.reduce(function (best, tab) {
      var path = new URL(tab.href).pathname;
      return here.indexOf(path) === 0 && path.length > new URL(best.href).pathname.length ? tab : best;
    }, tabs[0]);
  };
  var open = function (tab) {
    if (tab.getAttribute("aria-selected") === "true") return;
    tabs.forEach(function (one) {
      var on = one === tab;
      one.setAttribute("aria-selected", String(on));
      one.tabIndex = on ? 0 : -1;
      document.getElementById(one.getAttribute("aria-controls")).hidden = !on;
    });
    bar.scrollLeft = tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2;
    // A drawing made while its tab was hidden had no width to measure.
    globalThis.dispatchEvent(new Event("resize"));
    document.dispatchEvent(new CustomEvent("family-tab", { detail: { tab: tab.getAttribute("aria-controls") } }));
  };
  // The address names a tab, or something inside one: that tab opens.
  var follow = function (first) {
    if (paths) open(byPath());
    var name = "";
    try { name = decodeURIComponent(location.hash.slice(1)); } catch (error) { /* Not a name: the first tab stays. */ }
    var target = name === "" ? null : document.getElementById(name);
    var page = target === null ? null : target.closest(".fam-page");
    if (page === null || !box.contains(page)) { if (name === "" && !first && !paths) open(tabs[0]); return; }
    open(document.getElementById("tab-" + page.id));
    if (target !== page) target.scrollIntoView();
  };
  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (tab.getAttribute("aria-selected") !== "true") history.pushState(paths ? null : history.state, "", paths ? tab.href + location.search : tab.getAttribute("href"));
      open(tab);
    });
    tab.addEventListener("keydown", function (event) {
      var to = event.key === "ArrowRight" ? index + 1 : event.key === "ArrowLeft" ? index - 1 : event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : null;
      if (event.key === " ") { event.preventDefault(); tab.click(); return; }
      if (to === null) return;
      event.preventDefault();
      var next = tabs[(to + tabs.length) % tabs.length];
      next.focus({ preventScroll: true });
      next.click();
    });
  });
  // The page's <base> would send a link to a place on this page (#rules) to the front page.
  if (paths) document.addEventListener("click", function (event) {
    var link = event.target.closest === undefined ? null : event.target.closest("a[href^='#']");
    if (link === null || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    location.hash = link.getAttribute("href");
  });
  globalThis.addEventListener("hashchange", function () { follow(false); });
  globalThis.addEventListener("popstate", function () { follow(false); });
  follow(true);
})();
var familyHelp = (function familyHelpSwitch() {
  var KEY = "johnmorrisdotca.help";
  var STYLE = ".fam-help{display:none;flex:1 1 100%;grid-column:1/-1;width:0;min-width:100%;margin:0;font-size:.8rem;line-height:1.35;font-weight:400;letter-spacing:0;text-transform:none;text-align:left;color:var(--muted)}html[data-help=on] .fam-help{display:block}.fam-felt .fam-help{color:inherit;opacity:.85}";
  var style = document.createElement("style");
  style.id = "family-help-style";
  style.textContent = STYLE;
  document.head.appendChild(style);
  var root = document.documentElement;
  var asked = new globalThis.URLSearchParams(location.search).get("help");
  var kept = null;
  try { kept = localStorage.getItem(KEY); } catch (error) { /* Without storage, Help starts off. */ }
  var state = { on: asked === "on" || asked === "1" ? true : asked === "off" || asked === "0" ? false : kept === "on" };
  var japanese = function () { return root.lang === "ja"; };
  // An element's text in the page's language, or in the other language if there is none.
  var words = function (el, name) {
    var en = el.getAttribute("data-" + name + "-en");
    var ja = el.getAttribute("data-" + name + "-ja");
    return japanese() ? (ja !== null ? ja : en) : (en !== null ? en : ja);
  };
  var nearestRow = function (el) { return el.closest("[data-help-en],[data-help-ja]"); };
  var refresh = function () {
    document.querySelectorAll("[data-help-en],[data-help-ja]").forEach(function (row) {
      var text = words(row, "help");
      var line = null;
      // A segmented choice is a pill, so its line goes after it. The same applies to a container that the page's script fills
      // and whose children it counts, marked data-help-after. In any other row the line is the last child.
      var under = row.classList.contains("fam-seg") || row.hasAttribute("data-help-after");
      if (under) {
        if (row.nextElementSibling !== null && row.nextElementSibling.classList.contains("fam-help")) line = row.nextElementSibling;
      } else {
        for (var at = 0; at < row.children.length; at += 1) if (row.children[at].classList.contains("fam-help")) line = row.children[at];
      }
      if (line === null) {
        line = document.createElement("p");
        line.className = "fam-help";
        if (under) row.insertAdjacentElement("afterend", line); else row.appendChild(line);
      }
      if (line.textContent !== text) line.textContent = text;
      // Each button in the row gets the row's line as hover text, unless it has its own.
      row.querySelectorAll("button, [role=button]").forEach(function (button) {
        if (nearestRow(button) !== row || button.hasAttribute("data-tip-en") || button.hasAttribute("data-tip-ja")) return;
        if (button.hasAttribute("title") && !button.hasAttribute("data-help-title")) return;
        if (button.getAttribute("title") !== text) button.setAttribute("title", text);
        button.setAttribute("data-help-title", "");
      });
    });
    document.querySelectorAll("[data-tip-en],[data-tip-ja]").forEach(function (el) {
      var text = words(el, "tip");
      if (el.getAttribute("title") !== text) el.setAttribute("title", text);
    });
  };
  var pending = false;
  var MARKED = "[data-help-en],[data-help-ja],[data-tip-en],[data-tip-ja]";
  var isLine = function (node) { return node.nodeType === 1 && node.classList.contains("fam-help"); };
  // Only refresh for changes inside a help row (its line or a button may have been removed or added) or that add a marked element.
  // This ignores pictures that rebuild their nodes every frame, especially SVGs.
  var matters = function (records) {
    return records.some(function (record) {
      var target = record.target;
      if (target.closest("svg") !== null) return false;
      var added = Array.prototype.slice.call(record.addedNodes);
      if (nearestRow(target) !== null) return record.removedNodes.length > 0 || !added.every(isLine);
      return added.some(function (node) { return node.nodeType === 1 && (node.matches(MARKED) || node.querySelector(MARKED) !== null); });
    });
  };
  new MutationObserver(function (records) {
    if (pending || !matters(records)) return;
    pending = true;
    requestAnimationFrame(function () { pending = false; refresh(); });
  }).observe(document.body, { childList: true, subtree: true });
  var show = function (on, keep) {
    state.on = on;
    root.dataset.help = on ? "on" : "off";
    document.querySelectorAll("[data-help-switch]").forEach(function (button) { button.setAttribute("aria-pressed", String(on)); });
    if (keep) {
      try { localStorage.setItem(KEY, on ? "on" : "off"); } catch (error) { /* Not saved; still shown. */ }
    }
    document.dispatchEvent(new CustomEvent("family-help", { detail: { on: on } }));
  };
  document.querySelectorAll("[data-help-switch]").forEach(function (button) {
    button.addEventListener("click", function () { show(!state.on, true); });
  });
  state.refresh = refresh;
  state.set = function (on) { show(Boolean(on), true); };
  show(state.on, false);
  refresh();
  return state;
})();
(function familyCloth() {
  var CLOTHS = ${JSON.stringify(FAMILY_CLOTHS)};
  var KEY = "johnmorrisdotca.cloth";
  var asked = new globalThis.URLSearchParams(location.search).get("cloth");
  var kept = null;
  try { kept = localStorage.getItem(KEY); } catch (error) { /* Without storage, the cloth starts green. */ }
  var wear = function (name, keep) {
    if (!Object.prototype.hasOwnProperty.call(CLOTHS, name)) name = "green";
    var cloth = CLOTHS[name];
    var root = document.documentElement.style;
    root.setProperty("--felt", cloth.felt);
    root.setProperty("--felt-deep", cloth.deep);
    root.setProperty("--felt-ink", cloth.ink);
    document.documentElement.dataset.cloth = name;
    document.querySelectorAll("[data-cloth]").forEach(function (patch) {
      if (patch === document.documentElement) return;
      var chosen = patch.dataset.cloth === name;
      patch.setAttribute("aria-checked", String(chosen));
      // The patch is the middle 28 pixels of a 44-pixel button: the selected one has a ring close around it.
      patch.style.outline = chosen ? "2px solid currentColor" : "none";
      patch.style.outlineOffset = "-5px";
    });
    if (keep) {
      try { localStorage.setItem(KEY, name); } catch (error) { /* Not saved; still applied. */ }
      var query = new globalThis.URLSearchParams(location.search);
      if (name === "green") query.delete("cloth"); else query.set("cloth", name);
      var search = query.toString();
      globalThis.history.replaceState(history.state, "", location.pathname + (search ? "?" + search : "") + location.hash);
    }
    document.dispatchEvent(new CustomEvent("family-cloth", { detail: { cloth: name, colours: cloth } }));
  };
  document.querySelectorAll("button[data-cloth]").forEach(function (patch) {
    patch.addEventListener("click", function () { wear(patch.dataset.cloth, true); });
  });
  wear(asked !== null ? asked : kept !== null ? kept : "green", false);
})();
function familyLanguage(options) {
  var SHARED = ${JSON.stringify(FAMILY_WORDS)};
  var KEY = options.id + ".page.lang";
  var asked = new globalThis.URLSearchParams(location.search).get("lang");
  if (asked !== "ja" && asked !== "en") asked = null;
  var kept = null;
  try { kept = localStorage.getItem(KEY); } catch (error) { /* Without storage, the browser's language is used. */ }
  var pick = function (tag) { return String(tag).toLowerCase().indexOf("ja") === 0 ? "ja" : "en"; };
  var state = { lang: asked !== null ? asked : kept === "ja" || kept === "en" ? kept : pick(navigator.language), asked: asked };
  var word = function (key) {
    var own = options.words[state.lang] || {};
    return key in own ? own[key] : SHARED[state.lang][key];
  };
  state.word = word;
  state.say = function () {
    document.documentElement.lang = state.lang;
    document.querySelectorAll("[data-say]").forEach(function (el) { var text = word(el.dataset.say); if (text !== undefined) el.textContent = text; });
    document.querySelectorAll("[data-say-label]").forEach(function (el) { var text = word(el.dataset.sayLabel); if (text !== undefined) el.setAttribute("aria-label", text); });
    document.querySelectorAll("[data-say-placeholder]").forEach(function (el) { var text = word(el.dataset.sayPlaceholder); if (text !== undefined) el.setAttribute("placeholder", text); });
    document.querySelectorAll("[data-say-title]").forEach(function (el) { var text = word(el.dataset.sayTitle); if (text !== undefined) el.setAttribute("title", text); });
    familyHelp.refresh();
    var note = document.getElementById("unreviewed");
    if (note !== null) note.hidden = state.lang !== "ja";
  };
  var follow = function (lang) {
    state.lang = lang === "ja" ? "ja" : "en";
    state.say();
    if (typeof options.onChange === "function") options.onChange(state.lang);
  };
  state.set = function (lang) {
    var picker = document.querySelector("kazoku-language-picker");
    try { localStorage.setItem(KEY, lang === "ja" ? "ja" : "en"); } catch (error) { /* Not saved; still switched. */ }
    follow(lang);
    if (picker !== null && picker.value !== state.lang) picker.value = state.lang;
  };
  document.addEventListener("kazoku-languagechange", function (event) {
    if (event.detail.lang !== state.lang && (event.detail.lang === "ja" || event.detail.lang === "en")) follow(event.detail.lang);
  });
  state.say();
  return state;
}`;

/**
 * The shared embed builder. A package supplies its option list, groups, makers,
 * version and words; rendering a live preview remains the package's job.
 * This function is self-contained, so a site can write it out as a browser module.
 *
 * The code section. A builder page that holds the family's embed panel, <kazoku-embed-panel id="bld-embed">
 * (kazoku-ui's embed-panel, defined by the page) has it filled in: one tab for each of the maker's formats with
 * the builder's own names, the code of the choices that differ from the defaults, Copy, "Open the embed page"
 * (the maker's embed page with the choices), a note that the code includes only non-default choices, and, from
 * the config, `docsHref` and `credits` (a string, a list of pieces, some of them links, or a function of { maker, settings, lang }). The panel shows no
 * preview or size choice of its own, because the package provides the preview and choices (including size). The builder's
 * "Copy a link to this setup" and "Start again" go in the panel's actions slot. A page without the panel uses
 * its own code section (#bld-formats, #bld-panel, #bld-code, #bld-copy), so packages can switch when ready.
 */
export const FAMILY_EMBED_BUILDER_WORDS = {
  "en": {
    "pitch": "Choose settings, preview the embed, and copy the code for your page.",
    "previewTitle": "Preview",
    "makerLabel": "What to build",
    "notSet": "Not set",
    "on": "On",
    "off": "Off",
    "reset": "Reset",
    "startAgain": "Start again",
    "copy": "Copy code",
    "copied": "Copied.",
    "copyLink": "Copy a link to this setup",
    "linkCopied": "The link is copied.",
    "codeTitle": "The code",
    "codeText": "Choose how to embed this on your page.",
    "onlyDifferent": "Only choices that differ from the defaults are included in the code.",
    "defaultIs": "Default: {value}"
  },
  "ja": {
    "pitch": "設定を選んでプレビューを確認し、ページに埋め込むコードをコピーできます。",
    "previewTitle": "プレビュー",
    "makerLabel": "作るもの",
    "notSet": "指定なし",
    "on": "オン",
    "off": "オフ",
    "reset": "リセット",
    "startAgain": "最初からやり直す",
    "copy": "コードをコピー",
    "copied": "コピーしました",
    "copyLink": "この設定へのリンクをコピー",
    "linkCopied": "リンクをコピーしました",
    "codeTitle": "コード",
    "codeText": "ページへの埋め込み方法を選びます。",
    "onlyDifferent": "初期値と異なる選択だけがコードに含まれます。",
    "defaultIs": "初期値：{value}"
  }
};

export function familyEmbedBuilder(config) {
  const japaneseChoices = {"small": "小", "medium": "中", "large": "大", "auto": "自動", "light": "明るい", "dark": "暗い", "en": "英語", "ja": "日本語", "fr": "フランス語", "on": "オン", "off": "オフ", "none": "なし", "standard": "標準", "paper": "紙", "stickerless": "ステッカーレス", "focus": "フォーカス中", "page": "ページ全体", "fast": "速い", "normal": "標準", "slow": "遅い", "green": "緑", "blue": "青", "red": "赤", "black": "黒", "wood": "木目", "own": "本来の縦横比", "round": "丸", "plain": "シンプル", "four-colour": "4色", "english": "イギリス式", "realistic": "写実的", "classic-red": "クラシック（赤）", "classic-blue": "クラシック（青）", "ink-dots": "水玉", "rank": "数字順", "suit": "スート順", "face": "数札が先", "front": "先頭", "end": "末尾", "dealt": "配られた順", "kind": "種類順", "code": "コード順", "one": "1つだけ", "jade": "翡翠", "bamboo": "竹", "ink": "墨", "jarajara": "ジャラジャラ", "riichi": "リーチ麻雀", "riichi-black": "リーチ麻雀（黒）", "marble": "マーブル", "bright": "鮮やか", "colour-blind": "色覚に配慮", "soft": "やわらかい", "classic": "通常", "portals": "ワープ", "colours": "色", "numbers": "数字", "marbles": "玉", "lines": "線", "clockwise": "時計回り", "anticlockwise": "反時計回り", "world": "世界", "water": "水域", "all": "すべて", "place": "答えを入れる", "show": "表示", "count": "数える", "easy": "やさしい", "hard": "むずかしい"};
  const displayChoice = (option, lang, value) => option.choiceLabels?.[lang]?.[value] ?? (lang === "ja" ? option.id === "level" && value === "medium" ? "ふつう" : japaneseChoices[value] : undefined) ?? value;
  const titleFor = (settings) => String(globalThis.document?.documentElement?.lang ?? settings.lang ?? "en").startsWith("ja") ? config.titleJa ?? config.title ?? "埋め込み" : config.title ?? "Embed";
  const { packageName, major, site, makers, options = [], groups = {}, leftOut = {} } = config;
  if (!packageName || !/^\d+$/.test(String(major))) throw new Error("An embed builder needs a package name and npm major");
  const cdn = `https://cdn.jsdelivr.net/npm/${packageName}@${major}/dist/element-define.js`;
  const formats = config.formats ?? {
    element: { label: { en: "Custom element", ja: "カスタム要素" }, language: "html" },
    image: { label: { en: "Image", ja: "画像" }, language: "html" },
    iframe: { label: { en: "iframe", ja: "iframe" }, language: "html" },
    module: { label: { en: "ES module", ja: "ESモジュール" }, language: "js" },
    react: { label: { en: "React 19", ja: "React 19" }, language: "tsx" },
    vue: { label: { en: "Vue", ja: "Vue" }, language: "vue" },
    svelte: { label: { en: "Svelte", ja: "Svelte" }, language: "svelte" },
    angular: { label: { en: "Angular", ja: "Angular" }, language: "ts" },
    html: { label: { en: "Plain HTML", ja: "HTML" }, language: "html" },
    url: { label: { en: "iframe URL", ja: "iframe URL" }, language: "text" },
  };
  const quote = (text) => JSON.stringify(String(text)).replaceAll("<", "\\u003c");
  const plain = (value) => typeof value === "string" ? quote(value) : String(value);
  const escapeHtml = (value) => String(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const specFor = (maker) => {
    if (!Object.hasOwn(makers, maker)) throw new Error(`Unknown embed maker: ${maker}`);
    return makers[maker];
  };
  const required = (maker, id) => (specFor(maker).required ?? []).includes(id);
  const standing = (option, value) => {
    if (value === undefined || value === null || value === "") return true;
    if (option.default === undefined) return false;
    if (option.kind === "number") return Number(value) === Number(option.default);
    if (option.kind === "boolean") return Boolean(value) === Boolean(option.default);
    return String(value).toLowerCase() === String(option.default).toLowerCase();
  };
  const converted = (option, raw, maker) => {
    if (option.kind === "number") return Number((Number(raw) * (option.factor?.[maker] ?? 1)).toFixed(6));
    if (option.kind === "boolean") return Boolean(raw);
    if (option.choices?.every((choice) => /^[0-9.]+$/.test(choice))) return Number(raw);
    return raw;
  };
  function entriesFor(list, settings, maker) {
    const spec = specFor(maker);
    const out = [];
    for (const option of list) {
      const name = option.names[spec.names];
      if (name === undefined || standing(option, settings[option.id]) && !required(maker, option.id)) continue;
      const raw = settings[option.id] === undefined || settings[option.id] === "" ? option.default : settings[option.id];
      if (raw !== undefined) out.push({ id: option.id, name, value: converted(option, raw, maker), option });
    }
    return out;
  }
  function attributesFor(list, settings, maker) {
    const spec = specFor(maker);
    const out = [];
    for (const option of list) {
      const name = option.names[spec.element];
      if (name === undefined || standing(option, settings[option.id]) && !required(maker, option.id)) continue;
      const raw = settings[option.id] === undefined || settings[option.id] === "" ? option.default : settings[option.id];
      if (raw !== undefined) out.push([name, option.kind === "boolean" ? raw ? "" : "false" : String(raw)]);
    }
    return out;
  }
  const attr = ([name, value]) => value === "" ? ` ${name}` : ` ${name}="${escapeHtml(value)}"`;
  const tagOf = (spec, attributes, indent = "") => {
    const text = `<${spec.tag}${attributes.map(attr).join("")}></${spec.tag}>`;
    if (text.length + indent.length <= 80 || attributes.length < 3) return text;
    return `<${spec.tag}\n${attributes.map((one) => `${indent}  ${attr(one).trim()}`).join("\n")}\n${indent}></${spec.tag}>`;
  };
  const literal = (lines, indent = "") => {
    const one = `{ ${lines.join(", ")} }`;
    return one.length + indent.length <= 78 ? one : `{\n${lines.map((line) => `${indent}  ${line},`).join("\n")}\n${indent}}`;
  };
  function embedAddress(list, settings, maker) {
    const spec = specFor(maker);
    if (!spec.embed) return null;
    const pairs = attributesFor(list, settings, maker).map(([name, value]) => {
      const option = list.find((one) => one.names[spec.element] === name);
      return [name, option?.kind === "boolean" ? value === "" ? "1" : "0" : value];
    });
    const query = pairs.map(([name, value]) => `${encodeURIComponent(name)}=${encodeURIComponent(value).replaceAll("%20", "+").replaceAll("%27", "'")}`).join("&");
    return `${spec.embed}${query ? `${spec.parameters === "hash" ? "#" : "?"}${query}` : ""}`;
  }
  function frameSide(maker, settings) {
    const spec = specFor(maker);
    return typeof spec.width === "function" ? spec.width(settings) : spec.width ?? 360;
  }
  function codeFor(maker, format, list, settings) {
    const spec = specFor(maker);
    if (!spec.formats.includes(format)) return null;
    const call = entriesFor(list, settings, maker);
    const attrs = spec.element === undefined ? [] : attributesFor(list, settings, maker);
    const context = { maker, format, list, settings, call, attrs, spec, packageName, cdn, site, quote, plain, literal, tagOf, embedAddress, frameSide };
    const custom = config.code?.(context);
    if (custom !== undefined) return custom;
    const tag = tagOf(spec, attrs);
    const define = `import "${packageName}/element/define";`;
    if (format === "element" || format === "html") return `<script type="module" src="${cdn}"></script>\n${tag}`;
    if (format === "image") {
      const src = spec.image?.(settings);
      return src ? `<img src="${escapeHtml(src)}" alt="${escapeHtml(settings.label ?? titleFor(settings))}" />` : null;
    }
    if (format === "iframe" || format === "url") {
      const address = embedAddress(list, settings, maker);
      if (address === null) return null;
      const src = new globalThis.URL(address, site).href;
      if (format === "url") return src;
      const width = frameSide(maker, settings);
      const height = typeof spec.height === "function" ? spec.height(settings) : spec.height ?? width;
      return `<iframe src="${escapeHtml(src)}" title="${escapeHtml(titleFor(settings))}" width="${width}" height="${height}" style="border:0;max-width:100%" loading="lazy"></iframe>`;
    }
    if (format === "react") {
      const props = attrs.map(([name, value]) => {
        const option = list.find((one) => one.names[spec.element] === name);
        if (value === "") return name;
        if (value === "false" && option?.kind === "boolean") return `${name}={false}`;
        if (/^-?\d+(\.\d+)?$/.test(value) && option?.kind === "number") return `${name}={${value}}`;
        return /["\\<&>\r\n\t]/.test(value) ? `${name}={${quote(value)}}` : `${name}=${quote(value)}`;
      });
      const line = `<${spec.tag} ${props.join(" ")} />`;
      const body = line.length > 64 ? `(\n    <${spec.tag}\n${props.map((one) => `      ${one}`).join("\n")}\n    />\n  )` : line;
      return `// React 19 sets a custom element's properties, which write its attributes.\n${define}\n\nexport function ${config.component ?? "Example"}() {\n  return ${body};\n}`;
    }
    if (format === "vue") return `<script setup>\n${define}\n// In vite.config: vue({ template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith(${quote(spec.prefix ?? `${spec.tag.split("-")[0]}-`)}) } } })\n</script>\n\n<template>\n  ${tagOf(spec, attrs, "  ")}\n</template>`;
    if (format === "svelte") return `<script>\n  ${define}\n</script>\n\n${tagOf(spec, attrs)}`;
    if (format === "angular") return `import { CUSTOM_ELEMENTS_SCHEMA, Component } from "@angular/core";\n${define}\n\n@Component({\n  selector: ${quote(config.selector ?? "app-example")},\n  schemas: [CUSTOM_ELEMENTS_SCHEMA],\n  template: \`${tagOf(spec, attrs, "    ").replaceAll("\\", "\\\\").replaceAll("`", "\\`").replaceAll("${", "\\${")}\`,\n})\nexport class ${config.component ?? "Example"}Component {}`;
    if (format === "module") return `${define}\n\nconst element = globalThis.document.createElement(${quote(spec.tag)});\n${attrs.map(([name, value]) => `element.setAttribute(${quote(name)}, ${quote(value)});`).join("\n")}\ndocument.body.append(element);`;
    return null;
  }
  function toAddress(maker, list, settings) {
    const pairs = [["make", maker]];
    for (const option of list) {
      const value = settings[option.id];
      if (standing(option, value) && !required(maker, option.id) || value === undefined || value === "") continue;
      pairs.push([option.id, typeof value === "boolean" ? value ? "1" : "0" : String(value)]);
    }
    return pairs.map(([name, value]) => `${name}=${encodeURIComponent(value).replaceAll("%20", "+")}`).join("&");
  }
  function fromAddress(text, list) {
    const query = new globalThis.URLSearchParams(text.replace(/^[#?]/, ""));
    const asked = query.get("make");
    const maker = Object.hasOwn(makers, asked) ? asked : config.defaultMaker ?? Object.keys(makers)[0];
    const settings = {};
    for (const option of list) {
      if (!query.has(option.id)) continue;
      const raw = query.get(option.id);
      if (option.kind === "boolean") settings[option.id] = raw === "1" || raw === "true";
      else if (option.kind === "number") {
        const number = Number(raw);
        if (raw !== "" && Number.isFinite(number)) settings[option.id] = option.range ? Math.max(option.range.min, Math.min(option.range.max, number)) : number;
      } else if (option.kind === "choice") {
        if (option.choices.includes(raw)) settings[option.id] = raw;
      } else settings[option.id] = raw;
    }
    return { maker, settings };
  }
  function validateCoverage(declared) {
    const missing = [];
    for (const [kind, names] of Object.entries(declared)) {
      const listed = new Set(options.flatMap((option) => option.names[kind] === undefined ? [] : [option.names[kind].split(".")[0]]));
      for (const name of names) {
        if (listed.has(name)) continue;
        const reason = leftOut[`${kind}.${name}`];
        if (typeof reason !== "string" || reason.trim().length === 0) missing.push(`${kind}.${name}`);
      }
    }
    if (missing.length) throw new Error(`Embed options need rows or reasons: ${missing.join(", ")}`);
    return true;
  }
  /** Restore a copied setup from schema defaults; starter choices apply only when the address is not a copied link. */
  function restoreState(address, initial = {}, list = options) {
    const asked = fromAddress(address, list);
    const linked = new globalThis.URLSearchParams(String(address ?? "").replace(/^#/, "")).has("make");
    return { maker: asked.maker, settings: { ...(linked ? {} : initial[asked.maker]), ...asked.settings } };
  }

  const api = { makers, formats, options, groups, leftOut, cdn, entriesFor, attributesFor, embedAddress, frameSide, codeFor, toAddress, fromAddress, restoreState, validateCoverage,
    allCode: (maker, list, settings) => Object.fromEntries(specFor(maker).formats.map((format) => [format, codeFor(maker, format, list, settings)])),
    liveFor: (maker, list, settings) => ({ call: entriesFor(list, settings, maker), attrs: specFor(maker).element === undefined ? [] : attributesFor(list, settings, maker) }),
  };
  function mount({ words, language = globalThis.familyLanguage, renderPreview,
    initial = {}, colourDefault = (option) => option.default ?? "#000000", classPrefix = "family-bld" } = {}) {
  if (typeof language !== "function" || typeof renderPreview !== "function") throw new Error("A builder needs a language helper and live preview renderer");
    const $ = (id) => globalThis.document.getElementById(id);

    const WORDS = { en: { ...FAMILY_EMBED_BUILDER_WORDS.en, ...words.en }, ja: { ...FAMILY_EMBED_BUILDER_WORDS.ja, ...words.ja } };
    const START = initial;
    const optionList = api.options;
    const optionGroups = api.groups;
    const makerList = api.makers;
    const formatList = api.formats;
    const { codeFor, toAddress } = api;
    const asked = restoreState(globalThis.location.hash, START, optionList);
    let maker = asked.maker;
    let settings = asked.settings;
    let format = new globalThis.URLSearchParams(globalThis.location.hash.replace(/^#/, "")).get("show") ?? "";
    let preview = null;
    let previewKey = "";
    let typing = 0;
    /** A text update is waiting for more typing, so the code shown is out of date. */
    let pending = false;

    const page = language({ id: config.id, words: WORDS, onChange: () => draw() });
    const say = (key, values = {}) => Object.entries(values).reduce((text, [name, value]) => text.replaceAll(`{${name}}`, String(value)), WORDS[page.lang]?.[key] ?? page.word(key) ?? key);

    const spec = () => makerList[maker];
    /** Whether a choice applies to the selected maker. */
    const applies = (option) => option.names[spec().names] !== undefined || (spec().element !== undefined && option.names[spec().element] !== undefined);
    const optionValue = (option) => settings[option.id] ?? option.default;
    const unit = (option) => config.unit?.(option) ?? option.unit ?? "";

    function drawPreview() {
      const stage = $("bld-stage");
      const state = api.liveFor(maker, optionList, settings);
      const key = JSON.stringify([maker, state.call.map(({ name, value }) => [name, value]), state.attrs]);
      if (key === previewKey) return;
      previewKey = key;
      preview?.destroy?.();
      stage.dataset.maker = maker;
      stage.replaceChildren();
      const note = $("bld-note");
      note.textContent = "";
      preview = renderPreview({ stage, maker, settings, call: state.call, attrs: state.attrs, note, say });
    }

    /** The family's embed panel, when the page has one (`<kazoku-embed-panel id="bld-embed">`): it shows the tabs, code, Copy, embed page link, docs link and credit. Without it the page's own code section is used. */
    const panel = $("bld-embed");
    let panelKinds = "";
    let panelLang = "";

    function drawPanel() {
      const formats = spec().formats;
      // set the tabs, their names and the language only when they change, so each choice re-renders the panel once
      if (panelKinds !== formats.join(" ")) {
        panelKinds = formats.join(" ");
        panel.kinds = formats;
        panelLang = "";
      }
      if (panelLang !== page.lang) {
        panelLang = page.lang;
        panel.labels = Object.fromEntries(formats.map((name) => [name, formatList[name].label[page.lang]]));
        panel.setAttribute("lang", page.lang);
      }
      if (panel.kind !== format) panel.kind = format;
      // set links as attributes and call update only once the tag is defined: the page may define the panel after the builder mounts, and the panel reads everything at startup
      panel.setAttribute("open-href", api.embedAddress(optionList, settings, maker) ?? "");
      panel.update?.();
    }

    /** When the user picks a tab in the panel, update the builder's format and the address. */
    const panelKind = (event) => {
      if (event.detail.reason !== "kind" || event.detail.kind === format) return;
      format = event.detail.kind;
      keepAddress();
    };
    /** On a press inside the panel (especially Copy) while a text update is pending, update the code first. */
    const panelPress = () => {
      if (pending) changed();
    };
    if (panel) {
      // the package provides the preview and choices (including size), so hide both in the panel
      panel.toggleAttribute("no-preview", true);
      panel.toggleAttribute("no-size", true);
      if (config.docsHref) panel.setAttribute("docs-href", config.docsHref);
      panel.generate = ({ kind }) => codeFor(maker, kind, optionList, settings) ?? "";
      panel.note = () => say("onlyDifferent");
      if (config.credits !== undefined) panel.credits = typeof config.credits === "function" ? () => config.credits({ maker, settings, lang: page.lang }) : config.credits;
      panel.addEventListener("kazoku-embedchange", panelKind);
      panel.addEventListener("click", panelPress, true);
    }

    function drawCode() {
      const formats = spec().formats;
      if (!formats.includes(format)) format = formats[0];
      if (panel) return drawPanel();
      const tabs = $("bld-formats");
      tabs.replaceChildren(
        ...formats.map((name) => {
          const tab = globalThis.document.createElement("button");
          tab.type = "button";
          tab.setAttribute("role", "tab");
          tab.id = `bld-tab-${name}`;
          tab.dataset.format = name;
          tab.setAttribute("aria-controls", "bld-panel");
          tab.setAttribute("aria-selected", String(name === format));
          tab.tabIndex = name === format ? 0 : -1;
          tab.textContent = formatList[name].label[page.lang];
          tab.addEventListener("click", () => {
            format = name;
            drawCode();
            keepAddress();
            // The tabs were redrawn, so return focus to the selected one.
            $(`bld-tab-${format}`).focus();
          });
          tab.addEventListener("keydown", (event) => {
            const at = formats.indexOf(format);
            const to = event.key === "ArrowRight" ? Math.min(formats.length - 1, at + 1) : event.key === "ArrowLeft" ? Math.max(0, at - 1) : event.key === "Home" ? 0 : event.key === "End" ? formats.length - 1 : null;
            if (to === null) return;
            event.preventDefault();
            format = formats[to];
            drawCode();
            keepAddress();
            $(`bld-tab-${format}`).focus();
          });
          return tab;
        }),
      );
      refreshCode();
    }

    function refreshCode() {
      if (panel) return drawPanel();
      $("bld-panel").setAttribute("aria-labelledby", `bld-tab-${format}`);
      $("bld-code").textContent = codeFor(maker, format, optionList, settings) ?? "";
      $("bld-copy").disabled = $("bld-code").textContent === "";
      $("bld-code").dataset.format = format;
      $("bld-code").dataset.language = formatList[format].language;
    }

    function keepAddress() {
      globalThis.history.replaceState(null, "", `#${toAddress(maker, optionList, settings)}&show=${format}`);
    }

    /** Updates the preview, code and address after a choice. Typed text is debounced. */
    function changed(slowly = false) {
      const now = () => {
        pending = false;
        drawPreview();
        drawCode();
        keepAddress();
      };
      globalThis.clearTimeout(typing);
      pending = slowly;
      if (slowly) typing = globalThis.setTimeout(now, 200);
      else now();
    }

    /* ----- the controls, one for each choice the package offers ----- */

    function setValue(option, value, slowly = false) {
      if (value === undefined || value === "") delete settings[option.id];
      else settings[option.id] = value;
      keepAddress();
      changed(slowly);
    }

    const labelFor = (option, control) => {
      const label = globalThis.document.createElement("label");
      label.textContent = option.say[page.lang].label;
      label.htmlFor = control.id;
      return label;
    };
    const helpFor = (option) => {
      const line = globalThis.document.createElement("p");
      line.className = "fam-fine";
      line.textContent = option.say[page.lang].help;
      if (option.default !== undefined && option.kind !== "moves") {
        const shown = option.kind === "boolean" ? say(option.default ? "on" : "off") : `${displayChoice(option, page.lang, option.default)}${unit(option)}`;
        line.textContent += ` ${say("defaultIs", { value: shown })}`;
      }
      return line;
    };

    function segmented(option, values, labelOf) {
      const group = globalThis.document.createElement("div");
      group.className = "fam-seg";
      group.id = `opt-${option.id}`;
      group.setAttribute("role", "group");
      group.setAttribute("aria-label", option.say[page.lang].label);
      const shown = () => String(settings[option.id] ?? "");
      const made = [];
      for (const value of values) {
        const button = globalThis.document.createElement("button");
        button.type = "button";
        button.dataset.value = value;
        button.textContent = labelOf(value);
        const pressed = () => (value === "" ? settings[option.id] === undefined && option.default === undefined : shown() === value || (settings[option.id] === undefined && String(option.default) === value));
        button.setAttribute("aria-pressed", String(pressed()));
        button.addEventListener("click", () => {
          setValue(option, value === "" ? undefined : option.kind === "number" ? Number(value) : value);
          for (const other of made) other.setAttribute("aria-pressed", String(other.dataset.value === value));
        });
        made.push(button);
        group.append(button);
      }
      return group;
    }

    function control(option) {
      const box = globalThis.document.createElement("div");
      box.className = `${classPrefix}-option`;
      box.dataset.testid = `opt-${option.id}`;
      box.dataset.option = option.id;
      const name = option.say[page.lang].label;
      let main;
      if (option.kind === "boolean") {
        main = globalThis.document.createElement("button");
        main.type = "button";
        main.className = "fam-button";
        main.id = `opt-${option.id}`;
        const draw = () => {
          main.setAttribute("aria-pressed", String(Boolean(optionValue(option))));
          main.textContent = `${name}${page.lang === "ja" ? "：" : ": "}${say(optionValue(option) ? "on" : "off")}`;
        };
        draw();
        main.addEventListener("click", () => {
          setValue(option, !optionValue(option));
          draw();
        });
        box.append(main, helpFor(option));
        return box;
      }
      if (option.kind === "choice" && option.control === "select") {
        main = globalThis.document.createElement("select");
        main.className = "fam-field";
        main.id = `opt-${option.id}`;
        for (const value of [...(option.default === undefined ? [""] : []), ...option.choices]) {
          const item = globalThis.document.createElement("option");
          item.value = value;
          item.textContent = value === "" ? say("notSet") : displayChoice(option, page.lang, value);
          main.append(item);
        }
        main.value = String(optionValue(option) ?? "");
        main.addEventListener("change", () => setValue(option, main.value === "" ? undefined : main.value));
        box.append(labelFor(option, main), main, helpFor(option));
        return box;
      }
      if (option.kind === "choice") {
        const values = [...(option.default === undefined ? [""] : []), ...option.choices];
        main = segmented(option, values, (value) => (value === "" ? say("notSet") : displayChoice(option, page.lang, value)));
        const heading = globalThis.document.createElement("span");
        heading.className = "fam-label";
        heading.id = `opt-${option.id}-label`;
        heading.textContent = name;
        main.setAttribute("aria-labelledby", heading.id);
        main.removeAttribute("aria-label");
        box.append(heading, main, helpFor(option));
        return box;
      }
      if (option.kind === "number") {
        const { min, max, step } = option.range;
        if ((max - min) / step <= 6) {
          main = segmented(option, Array.from({ length: Math.round((max - min) / step) + 1 }, (_, at) => String(Number((min + at * step).toFixed(6)))), (value) => value);
          const heading = globalThis.document.createElement("span");
          heading.className = "fam-label";
          heading.id = `opt-${option.id}-label`;
          heading.textContent = name;
          main.setAttribute("aria-labelledby", heading.id);
          main.removeAttribute("aria-label");
          box.append(heading, main, helpFor(option));
          return box;
        }
        const row = globalThis.document.createElement("div");
        row.className = `${classPrefix}-number`;
        const number = globalThis.document.createElement("input");
        number.type = "number";
        number.className = "fam-field";
        number.id = `opt-${option.id}`;
        Object.assign(number, { min, max, step });
        number.value = settings[option.id] === undefined ? "" : String(settings[option.id]);
        number.placeholder = option.default === undefined ? say("notSet") : String(option.default);
        const range = globalThis.document.createElement("input");
        range.type = "range";
        Object.assign(range, { min, max, step });
        range.value = String(optionValue(option) ?? min);
        range.setAttribute("aria-label", name);
        range.addEventListener("input", () => {
          number.value = range.value;
          setValue(option, Number(range.value));
        });
        number.addEventListener("input", () => {
          const parsed = Number(number.value);
          if (number.value === "") setValue(option, undefined, true);
          else if (Number.isFinite(parsed)) {
            range.value = number.value;
            setValue(option, Math.max(min, Math.min(max, parsed)), true);
          }
        });
        row.append(number, range);
        box.append(labelFor(option, number), row, helpFor(option));
        return box;
      }
      if (option.kind === "colour") {
        const row = globalThis.document.createElement("div");
        row.className = `${classPrefix}-colour`;
        const input = globalThis.document.createElement("input");
        input.type = "color";
        input.id = `opt-${option.id}`;
        const fallback = () => colourDefault(option);
        input.value = settings[option.id] ?? fallback();
        const clear = globalThis.document.createElement("button");
        clear.type = "button";
        clear.className = "fam-button";
        clear.textContent = say("reset");
        clear.hidden = settings[option.id] === undefined;
        input.addEventListener("input", () => {
          setValue(option, input.value);
          clear.hidden = false;
        });
        clear.addEventListener("click", () => {
          setValue(option, undefined);
          input.value = fallback();
          clear.hidden = true;
        });
        row.append(input, clear);
        box.append(labelFor(option, input), row, helpFor(option));
        return box;
      }
      const field = globalThis.document.createElement(option.kind === "moves" ? "textarea" : "input");
      field.className = "fam-field";
      field.id = `opt-${option.id}`;
      if (option.kind === "moves") {
        field.rows = 2;
        field.dataset.mono = "true";
        field.spellcheck = false;
        field.autocapitalize = "off";
      }
      field.value = settings[option.id] ?? (option.kind === "moves" ? option.default : "");
      field.addEventListener("input", () => setValue(option, field.value, true));
      box.append(labelFor(option, field), field, helpFor(option));
      return box;
    }

    function drawControls() {
      const groups = $("bld-groups");
      const order = Object.keys(optionGroups);
      const made = [];
      for (const group of order) {
        const options = optionList.filter((option) => option.group === group && applies(option));
        if (options.length === 0) continue;
        const details = globalThis.document.createElement("details");
        details.className = `fam-panel ${classPrefix}-group`;
        details.open = true;
        details.dataset.group = group;
        const summary = globalThis.document.createElement("summary");
        summary.textContent = optionGroups[group][page.lang];
        const body = globalThis.document.createElement("div");
        body.className = `${classPrefix}-options`;
        const faces = options.filter((option) => option.kind === "colour");
        for (const option of options.filter((one) => one.kind !== "colour")) body.append(control(option));
        if (faces.length > 0) {
          const grid = globalThis.document.createElement("div");
          grid.className = `${classPrefix}-colours`;
          for (const option of faces) grid.append(control(option));
          body.append(grid);
        }
        details.append(summary, body);
        made.push(details);
      }
      groups.replaceChildren(...made);
    }

    function draw() {
      for (const button of $("bld-makers").children) button.setAttribute("aria-pressed", String(button.dataset.maker === maker));
      $("bld-maker-says").textContent = say(spec().description);
      drawControls();
      previewKey = "";
      changed();
    }

    for (const button of $("bld-makers").children) {
      button.addEventListener("click", () => {
        maker = button.dataset.maker;
        settings = { ...START[maker], ...settings };
        draw();
      });
    }
    $("bld-reset").addEventListener("click", () => {
      settings = { ...START[maker] };
      draw();
    });

    const copy = async (text, into, word) => {
      try {
        await globalThis.navigator.clipboard.writeText(text);
        into.textContent = say(word);
      } catch {
        into.textContent = "";
      }
    };
    $("bld-copy")?.addEventListener("click", () => { changed(); if ($("bld-code").textContent !== "") void copy($("bld-code").textContent, $("bld-code-copied"), "copied"); });
    $("bld-link").addEventListener("click", () => { keepAddress(); void copy(globalThis.location.href, $("bld-copied"), "linkCopied"); });

    draw();
    globalThis.document.documentElement.dataset.ready = "true";

    return { get maker() { return maker; }, get settings() { return { ...settings }; },
      draw, refreshCode, destroy() {
        globalThis.clearTimeout(typing);
        preview?.destroy?.();
        if (panel) {
          panel.removeEventListener("kazoku-embedchange", panelKind);
          panel.removeEventListener("click", panelPress, true);
          panel.generate = undefined;
          panel.note = "";
          panel.credits = "";
        }
      },
    };

  }
  api.mount = mount;
  return api;
}
