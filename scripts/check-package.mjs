// Packs the package the way it is published (`npm pack`), installs the tarball into an empty project, and uses it as somebody who installed it would: every entry in
// `exports` imported, the element's tag defined once on a stand-in registry and left alone when it is already taken, and the pure entry run on a server with no DOM.
// A package whose `exports` name a file that is not in the tarball fails here, before it is published. `pnpm test:package` builds first.
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Each part: its subpath, its tag, the element class and define function, the names its pure entry must export, and a run on the pure entry. */
const PARTS = [
  {
    name: "view-controls", tag: "kazoku-view-controls", cls: "ViewControlsElement", define: "defineViewControls",
    pure: ["createViewController", "parseAddress", "formatAddress", "parseKeys", "zoomAbout", "pinchTo", "dragTurn", "wrapYaw", "WORDS", "wordsFor", "languageOf", "TAG", "EVENT"],
    run: `const view = pure.createViewController({ size: () => ({ width: 400, height: 300 }) });
  view.zoomAt(2, { x: 0, y: 0 });
  assert.equal(view.state.zoom, 2);`,
  },
  {
    name: "theme-switch", tag: "kazoku-theme-switch", cls: "ThemeSwitchElement", define: "defineThemeSwitch",
    pure: ["applyTheme", "parseModes", "parseTheme", "readTheme", "resolveTheme", "themeOf", "THEMES", "WORDS", "wordsFor", "languageOf", "TAG", "EVENT"],
    run: `assert.equal(pure.resolveTheme("auto", true), "dark");
  assert.deepEqual(pure.parseModes("dark light"), ["light", "dark"]);`,
  },
  {
    name: "language-picker", tag: "kazoku-language-picker", cls: "LanguagePickerElement", define: "defineLanguagePicker",
    pure: ["applyLanguage", "languageName", "matchLanguage", "parseLanguages", "startingLanguage", "WORDS", "wordsFor", "languageOf", "TAG", "EVENT"],
    run: `assert.equal(pure.languageName("ja"), "日本語");
  assert.deepEqual(pure.parseLanguages("EN, ja_JP fr"), ["en", "ja-jp", "fr"]);
  assert.equal(pure.startingLanguage({ list: ["en", "ja"], preferred: ["ja-JP"] }), "ja");`,
  },
  {
    name: "address-state", pure: ["applyParams", "createAddressState", "createAddressWriter", "readParam", "readParams"],
    run: `assert.equal(pure.applyParams("?a=1&b=2", { a: null, c: "3" }), "?b=2&c=3");
  assert.deepEqual(pure.readParams("?x=1"), { x: "1" });`,
  },
  {
    name: "save-image", tag: "kazoku-save-image", cls: "SaveImageElement", define: "defineSaveImage",
    pure: ["filenameFor", "parseFormats", "pixelSize", "formatsFor", "renderImage", "saveImage", "downloadBlob", "WORDS", "wordsFor", "languageOf", "TAG", "EVENT"],
    run: `assert.equal(pure.filenameFor("a/b: c.png", "svg"), "a-b- c.svg");
  assert.deepEqual(pure.parseFormats("svg"), ["svg"]);`,
  },
  {
    name: "speed-buttons", tag: "kazoku-speed-buttons", cls: "SpeedButtonsElement", define: "defineSpeedButtons",
    pure: ["DEFAULT_STEPS", "nearestStep", "parseSpeed", "parseSteps", "speedText", "startStep", "stepFrom", "WORDS", "wordsFor", "languageOf", "TAG", "EVENT"],
    run: `assert.deepEqual(pure.parseSteps("1, 10 100"), [1, 10, 100]);
  assert.equal(pure.speedText(0.5), "0.5×");
  assert.equal(pure.stepFrom(2, [0.5, 1, 2]), 0.5);`,
  },
  {
    name: "embed-panel", tag: "kazoku-embed-panel", cls: "EmbedPanelElement", define: "defineEmbedPanel",
    pure: ["DEFAULT_KINDS", "DEFAULT_SIZES", "EMBED_KINDS", "embedSnippet", "attrText", "filterItems", "groupsOf", "kindLabel", "nearestSize", "parseKinds", "parseSizes", "WORDS", "wordsFor", "languageOf", "TAG", "EVENT"],
    run: `assert.deepEqual(pure.parseSizes("480 160"), [160, 480]);
  assert.equal(pure.embedSnippet("iframe", { package: "p", cdn: "c", tag: "x-y", element: "", entries: [], attrs: [], name: "y", iframe: { src: "e.html", title: "T", width: 160, height: 160 } }).includes('width="160"'), true);
  assert.deepEqual(pure.filterItems([{ id: "a", label: "Mars" }, { id: "b", label: "Sun" }], "ma").map((i) => i.id), ["a"]);`,
  },
  {
    name: "renderer", pure: ["createSharedRenderer", "createScheduler", "createAssetCache", "createStillCache", "pixelRatioFor", "disposeDeep", "MAX_PIXELS", "MAX_SIDE", "MAX_RATIO"],
    run: `assert.ok(pure.pixelRatioFor(5120, 2880, 2) < 2);
  const cache = pure.createAssetCache({ lingerMs: 0 });
  let freed = 0;
  cache.acquire("k", () => 1, () => { freed += 1; });
  cache.release("k");
  assert.equal(freed, 1);
  assert.equal(typeof pure.createSharedRenderer({ load: async () => ({}) }).view, "function");`,
  },
  {
    name: "testing", pure: ["COUNT_SCRIPT", "GPU_KINDS", "gpuObjects", "readCounts", "canvasSize", "withinPixelBudget", "SOFTWARE_GL_ARGS", "drainGpu", "untilStill", "drawCounts", "checkGestures", "bestShift", "GESTURES", "GESTURE_NAMES", "acquireBrowserLock", "withBrowserLock", "browserLockStatus", "browserQueueStatus", "clearBrowserLock", "orderBrowserQueue", "setBrowserPriority"],
    run: `assert.equal(pure.withinPixelBudget({ pixels: 7e6, side: 3000, count: 1 }), false);
  assert.ok(pure.COUNT_SCRIPT.includes("__kazokuCount"));
  assert.ok(pure.SOFTWARE_GL_ARGS.includes("--disable-gpu-rasterization"));
  assert.deepEqual(pure.GESTURE_NAMES, Object.keys(pure.GESTURES));`,
  },
  {
    name: "replay-bar", tag: "kazoku-replay-bar", cls: "ReplayBarElement", define: "defineReplayBar",
    pure: ["addressKeys", "DEFAULT_STEPS", "flagOn", "PLAY_KEY", "REPEAT_KEY", "SPEED_KEY", "WORDS", "wordsFor", "languageOf", "TAG", "EVENT"],
    run: `assert.equal(pure.flagOn("on"), true);
  assert.equal(pure.flagOn("off"), false);
  assert.deepEqual(pure.addressKeys("play:p"), { play: "p", repeat: "repeat" });`,
  },
  {
    name: "options-window", tag: "kazoku-options-window", cls: "OptionsWindowElement", define: "defineOptionsWindow",
    pure: ["VARIANTS", "parseVariant", "SNAPS", "settle", "namedPlace", "parsePlace", "frameOf", "addressKeys", "OPEN_KEY", "PLACE_KEY", "WORDS", "wordsFor", "languageOf", "gestureHelp", "TAG"],
    run: `assert.equal(pure.parseVariant("nope"), "card");
  assert.equal(pure.settle({ width: 800, height: 600 }, { width: 280, height: 160 }, { x: 4, y: 4 }).snap, "tl");
  assert.equal(pure.frameOf("shelf", { title: "Planet options", help: "h", open: true }).presentation, "edge");
  assert.equal(pure.addressKeys("open:ow").open, "ow");`,
  },
  {
    name: "print", pure: ["PAGES", "pageSize", "printableSize", "layoutOf", "tilePoster", "cutMarks", "qrMatrix", "qrSvg", "TYPE_PRESETS", "printCss", "buildSheet", "openPrintView", "printSheet", "WORDS", "wordsFor", "languageOf", "pageOf"],
    run: `assert.deepEqual(pure.pageSize("a4", "landscape"), { widthMm: 297, heightMm: 210 });
  assert.equal(pure.tilePoster({ widthMm: 400, heightMm: 300, page: "a4" }).pages, 6);
  assert.equal(pure.qrMatrix("https://example.com/").length, 25);
  assert.ok(pure.printCss({ page: "letter" }).includes("215.9mm 279.4mm"));`,
  },
  {
    name: "wide-layout", tag: "kazoku-wide-toggle", cls: "WideToggleElement", define: "defineWideToggle",
    pure: ["parseWide", "wideOf", "applyWide", "readWide", "isTyping", "wideCss", "WIDE_ATTRIBUTE", "WIDE_ADDRESS_KEY", "WIDE_STORAGE_KEY", "WORDS", "wordsFor", "languageOf", "TAG", "EVENT"],
    run: `assert.equal(pure.parseWide("on"), true);
  assert.equal(pure.parseWide("normal"), false);
  assert.equal(pure.readWide({ search: "?wide=on" }), true);
  assert.ok(pure.wideCss().includes('[data-wide="on"] .kazoku-stage'));`,
  },
  {
    name: "full-screen", tag: "kazoku-full-screen", cls: "FullScreenElement", define: "defineFullScreen",
    pure: ["fullCss", "FULL_ATTRIBUTE", "FULL_PART_ATTRIBUTE", "FULL_MIN_WIDTH_PX", "WORDS", "wordsFor", "languageOf", "TAG", "EVENT"],
    run: `assert.ok(pure.fullCss().includes("[data-full-part]"));
  assert.equal(pure.wordsFor("en").open, "Full screen");`,
  },
  {
    name: "detail-view", tag: "kazoku-detail-view", cls: "DetailViewElement", define: "defineDetailView",
    pure: ["tabsOf", "chooseTab", "nextTab", "stepOf", "keepsKey", "subjectSize", "squareIn", "COLLAPSED_PX", "PHONE_MAX_WIDTH_PX", "SUBJECT_PROPERTIES", "WORDS", "wordsFor", "languageOf", "TAG", "EVENT_CLOSE", "EVENT_STEP", "EVENT_TAB", "EVENT_CHANGE"],
    run: `assert.equal(pure.nextTab(["a", "b", "c"], "c", "ArrowRight"), "a");
  assert.equal(pure.stepOf("ArrowLeft", { previous: true, next: false }), -1);
  assert.equal(pure.subjectSize(390, 72, 1000), 72);`,
  },
  {
    name: "page-frame", tag: "kazoku-page-header", cls: "PageHeaderElement", define: "definePageFrame", also: [{ tag: "kazoku-page-credits", cls: "PageCreditsElement" }, { tag: "kazoku-page-footer", cls: "PageFooterElement" }],
    pure: ["pageTitle", "pickText", "escapeHtml", "pageHeadHtml", "applyPageMeta", "watchPageMeta", "pageHeaderHtml", "pageCreditsHtml", "pageFooterHtml", "creditsText", "pageProblems", "samePage", "WORDS", "wordsFor", "languageOf", "TAG", "CREDITS_TAG", "FOOTER_TAG"],
    run: `assert.equal(pure.pageTitle({ name: "Hoshi Stars", what: "The 88 constellations" }), "Hoshi Stars: The 88 constellations");
  assert.ok(pure.pageHeadHtml({ en: { name: "A", what: "B", description: "C & D" } }).includes('content="C &amp; D"'));
  assert.equal(pure.samePage("index.html", "https://example.org/demo/?lang=ja"), true);
  assert.deepEqual(pure.pageProblems("<!doctype html><title>T: x</title><meta name=\\"description\\" content=\\"A sentence that says what the page is.\\">" + pure.pageHeaderHtml({ en: { name: "T", what: "x", description: "d" } }) + pure.pageCreditsHtml({ en: "Our own data." })), []);`,
  },
  {
    name: "interface", tag: "kazoku-control-bar", cls: "ControlBarElement", define: "defineInterface",
    also: [
      { tag: "kazoku-icon-button", cls: "IconButtonElement" }, { tag: "kazoku-button", cls: "ButtonElement" }, { tag: "kazoku-segmented-switch", cls: "SegmentedSwitchElement" },
      { tag: "kazoku-scale-switch", cls: "ScaleSwitchElement" }, { tag: "kazoku-object-card", cls: "ObjectCardElement" }, { tag: "kazoku-layers-panel", cls: "LayersPanelElement" },
      { tag: "kazoku-top-bar", cls: "TopBarElement" }, { tag: "kazoku-reading-page", cls: "ReadingPageElement" },
    ],
    pure: ["TAGS", "COLOURS", "FONTS", "RADII", "SIZES", "tokensCss", "installTokens", "contrastRatio", "unreadablePairs", "ICONS", "iconSvg", "WORDS", "wordsFor", "languageOf", "speedWords", "stepSpeed", "formatMoment", "SPEED_LADDER", "CONTROL_ORDER", "parseControls", "SCALE_STEPS", "parseScaleSteps", "parseSegments", "cardProblems", "formatValue", "sourcesFromCredits", "trailText", "readingProblems", "TAG"],
    run: `assert.deepEqual(pure.CONTROL_ORDER.slice(0, 3), ["slower", "play", "faster"]);
  assert.deepEqual(pure.parseScaleSteps("stars solar"), ["solar", "stars"]);
  assert.equal(pure.speedWords(3600, "en", true, pure.WORDS.en), "1 hour each second");
  assert.equal(pure.formatMoment(Date.UTC(2026, 10, 10, 21, 14), "en", "utc"), "10 Nov 2026 · 21:14");
  assert.deepEqual(pure.unreadablePairs(), []);
  assert.ok(pure.tokensCss().includes("--kui-sun: #F2B84B"));`,
  },
  {
    name: "clock", pure: ["createFamilyClock", "createClockSlot", "readClockAddress", "clockAddress", "prefersReducedMotion", "browserSource", "CLOCK_KEYS"],
    run: `let wall = 0;
  let page = 0;
  const clock = pure.createFamilyClock({ start: 1000, speed: 10, source: { now: () => page, wall: () => wall } });
  page = 500;
  assert.equal(clock.advance(), 6000);
  clock.pause();
  page = 900;
  assert.equal(clock.advance(), 6000);
  assert.deepEqual(pure.readClockAddress("?speed=60&play=off"), { speed: 60, paused: true });`,
  },
  {
    name: "pan-zoom", pure: ["createPanZoomController", "zoomAbout", "panBy", "wheelFactor", "clampZoom", "distance"],
    run: `const at = pure.zoomAbout({ x: 0, y: 0, zoom: 1 }, 2, 100, 0, 0.5, 8);
  assert.deepEqual(at, { x: -100, y: 0, zoom: 2 });
  const seen = [];
  const controller = pure.createPanZoomController({ minZoom: 0.6, maxZoom: 60, onChange: (view) => seen.push(view.zoom) });
  controller.zoomBy(1000);
  assert.deepEqual(seen, [60]);`,
  },
  {
    name: "stack-layout", pure: ["stackLayout", "seededRandom"],
    run: `assert.deepEqual(pure.stackLayout(1), []);
  assert.deepEqual(pure.stackLayout(5, { seed: 3 })[0], { x: -0.013, y: -0.004, rotate: -0.217 });
  assert.equal(pure.stackLayout(52).length, 10);`,
  },
  {
    name: "scene", pure: ["composeScene", "planSlices", "placeInFrame", "orbitOffsetKm", "fitDistanceKm", "lowPrecisionSun", "subKm", "lengthKm", "AU_KM", "SKY_RADIUS", "SKY_NEAR", "SKY_FAR"],
    run: `const slices = pure.planSlices([{ id: "rocket", distanceKm: 0.05, radiusKm: 0.01 }, { id: "earth", distanceKm: 6778, radiusKm: 6378 }]);
  assert.deepEqual(slices.map((slice) => slice.ids), [["earth"], ["rocket"]]);
  assert.ok(Math.abs(pure.lengthKm(pure.lowPrecisionSun(Date.UTC(2000, 0, 1, 12))) - pure.AU_KM) < 0.02 * pure.AU_KM);`,
  },
  {
    name: "body-label", pure: ["bodyLabelLayout", "bodyLabelFacing", "createBodyLabel", "loadBodyLabelFont", "BODY_LABEL_FACE_WIDTH", "BODY_LABEL_HEIGHTS", "BODY_LABEL_MAX_LATITUDE", "BODY_LABEL_FONT", "BODY_LABEL_FONT_BYTES"],
    run: `assert.deepEqual(pure.bodyLabelLayout({ widthEm: 4, repeat: "both" }).spans.map((span) => span.centre), [0, 180]);
  assert.ok(pure.bodyLabelLayout({ widthEm: 40, size: "large" }).spans[0].width <= pure.BODY_LABEL_FACE_WIDTH);
  assert.equal(Math.round(pure.bodyLabelFacing(0, -5, 0) * 180 / Math.PI), 90);
  assert.equal(pure.BODY_LABEL_FONT, "Microma JP");`,
  },
  {
    name: "collection-picker", tag: "kazoku-collection-picker", cls: "CollectionPickerElement", define: "defineCollectionPicker",
    pure: ["addId", "indexItems", "moveId", "removeId", "searchItems", "SUGGEST_LIMIT", "WORDS", "wordsFor", "languageOf", "TAG", "EVENT"],
    run: `assert.deepEqual(pure.searchItems(pure.indexItems([{ kind: "body", id: "m", name: "Mars" }]), "mar").map((item) => item.id), ["m"]);
  assert.deepEqual(pure.addId(["a"], "b"), ["a", "b"]);`,
  },
  {
    name: "menu", tag: "kazoku-menu", cls: "MenuElement", define: "defineMenu",
    pure: ["parseWhich", "WORDS", "wordsFor", "languageOf", "TAG", "EVENT"],
    run: `assert.equal(pure.parseWhich("resources"), "resources");
  assert.equal(pure.parseWhich(null), "settings");
  assert.equal(pure.TAG, "kazoku-menu");`,
  },
  {
    name: "search-box", tag: "kazoku-search-box", cls: "SearchBoxElement", define: "defineSearchBox",
    pure: ["rank", "RANK", "highlight", "planLines", "chipsOf", "announcement", "actionsOf", "stepIndex", "MAX_ACTIONS", "createSearchRunner", "createPreviewLoader", "previewView", "rowIconSpec", "countPhrase", "WORDS", "wordsFor", "languageOf", "TAG", "EVENT"],
    run: `assert.equal(pure.rank("mar", "Mars"), pure.RANK.prefix);
  assert.equal(pure.rowIconSpec({ name: "disc", color: "#c1440e" }).color, "#c1440e");
  assert.equal(pure.previewView({ id: "m", label: "Mars" }, "Planets", undefined).kind, "Planets");
  assert.deepEqual(pure.highlight("Mars", "ar").map((part) => part.match), [false, true, false]);
  assert.equal(pure.TAG, "kazoku-search-box");`,
  },
  {
    name: "time-scrubber", tag: "kazoku-time-scrubber", cls: "TimeScrubberElement", define: "defineTimeScrubber",
    pure: ["applyMove", "DATE_KEY", "fieldText", "isoDate", "keyMove", "momentAt", "parseDate", "stepBy", "valueText", "windowFor", "WORDS", "wordsFor", "languageOf", "TAG", "EVENT"],
    run: `assert.equal(pure.isoDate(pure.parseDate("2026年11月17日")), "2026-11-17");
  assert.equal(pure.valueText(pure.parseDate("2026-11-17"), "month", "en"), "November 2026");
  assert.equal(pure.fieldText(pure.stepBy(pure.parseDate("2026-01-31"), "month", 1), "en"), "2026-02-28");`,
  },
  {
    name: "recent-searches", tag: "kazoku-recent-searches", cls: "RecentSearchesElement", define: "defineRecentSearches",
    pure: ["DEFAULT_MAX", "filterSearches", "parseHistory", "parseMax", "rememberSearch", "removeSearch", "WORDS", "TAG", "PICK_EVENT", "CHANGE_EVENT"],
    run: `assert.equal(pure.DEFAULT_MAX, 10);
  assert.deepEqual(pure.rememberSearch(["Moon", "Mars"], "mars"), ["mars", "Moon"]);`,
  },
  {
    name: "ruby", tag: "kazoku-ruby", cls: "RubyElement", define: "defineRuby",
    pure: ["ruby", "TAG"],
    run: `assert.equal(pure.ruby("家紋", "かもん"), "<ruby>家紋<rt>かもん</rt></ruby>");`,
  },
  {
    name: "choice-buttons", tag: "kazoku-choice-buttons", cls: "ChoiceButtonsElement", define: "defineChoiceButtons",
    pure: ["CHOICE_ADDRESS_KEY", "choiceFromSelect", "labelOf", "moveChoice", "parseLayout", "parseOptions", "pickValue", "startValue", "WORDS", "wordsFor", "languageOf", "TAG", "EVENT"],
    run: `assert.equal(pure.moveChoice("ArrowRight", ["2d", "3d"], "3d"), "2d");
  assert.deepEqual(pure.parseOptions([{ value: "2d", label: "2D" }, { value: "2d" }, { value: "" }]), [{ value: "2d", label: "2D" }]);
  assert.equal(pure.startValue("3d", [{ value: "2d", label: "2D" }]), "2d");`,
  },
  {
    name: "filter-bar", tag: "kazoku-filter-bar", cls: "FilterBarElement", define: "defineFilterBar",
    pure: ["chipText", "cleanValue", "countActive", "readAddress", "readRange", "toggleValue", "writeAddress", "WORDS", "wordsFor", "languageOf", "TAG", "EVENT"],
    run: `const groups = [{ id: "month", label: "Month", options: [{ value: "jan", label: "Jan" }, { value: "feb", label: "Feb" }], multiple: true }];
  assert.deepEqual(pure.readAddress(groups, "?month=feb,jan"), { month: ["jan", "feb"] });
  assert.equal(pure.writeAddress("", groups, { month: ["jan", "feb"] }), "?month=jan%2Cfeb");
  assert.equal(pure.chipText(groups[0], ["jan", "feb"], "en", pure.WORDS.en), "2 chosen");`,
  },
  {
    name: "favourites", tag: "kazoku-favourites", cls: "FavouritesElement", define: "defineFavourites", also: [{ tag: "kazoku-favourite-button", cls: "FavouriteButtonElement" }],
    pure: ["createFavourites", "DEFAULT_STORE_KEY", "favouriteId", "favouritesFor", "mergeFavourites", "parseFavourites", "WORDS", "TAG", "BUTTON_TAG", "EVENT"],
    run: `assert.equal(pure.favouriteId("hoshi", "star", "HR2491"), "hoshi:star:HR2491");
  const list = pure.createFavourites({ storage: undefined });
  assert.equal(list.toggle({ id: "hoshi:star:M31", title: "Andromeda Galaxy" }), true);
  assert.deepEqual(pure.parseFavourites(list.exportJson()).map((one) => one.id), ["hoshi:star:M31"]);`,
  },
];
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const windows = process.platform === "win32";
const scratch = mkdtempSync(join(tmpdir(), "kazoku-package-"));

function run(command, args, cwd) {
  const ran = spawnSync(command, args, { cwd, encoding: "utf8", shell: windows && command === "npm" });
  if (ran.status !== 0) {
    console.error(`FAIL ${command} ${args.join(" ")}\n${ran.stdout}\n${ran.stderr}`);
    process.exit(1);
  }
  return ran.stdout;
}

const packed = JSON.parse(run("npm", ["pack", "--json", "--ignore-scripts", "--pack-destination", scratch], root));
const tarball = join(scratch, packed[0].filename);
const inTarball = new Set(packed[0].files.map((file) => file.path));
console.log(`ok   npm pack: ${packed[0].filename}, ${packed[0].files.length} files`);
const shipped = [...inTarball].filter((file) => file.startsWith("docs/") || file.startsWith("demo/") || /\.(webp|png|jpe?g|gif)$/.test(file));
if (shipped.length > 0) {
  console.error(`FAIL the tarball holds the demo, docs or pictures: ${shipped.join(", ")}`);
  process.exit(1);
}
console.log("ok   no demo, doc or picture is in the tarball");

const pointed = [pkg.main, pkg.module, pkg.types, ...Object.values(pkg.exports).flatMap((entry) => (typeof entry === "string" ? [entry] : Object.values(entry))), ...Object.values(pkg.bin)];
for (const file of new Set(pointed)) {
  if (!inTarball.has(file.replace(/^\.\//, ""))) {
    console.error(`FAIL package.json points at ${file}, which is not in the tarball`);
    process.exit(1);
  }
}
console.log(`ok   every file package.json points at is in the tarball (${new Set(pointed).size})`);
// the name-on-a-globe font is fetched by a URL beside its module, so it and its two notices (SIL OFL 1.1, which must travel with it) are in the tarball
for (const file of ["dist/body-label/fonts/MicromaJP-Regular.woff2", "dist/body-label/fonts/OFL-Michroma.txt", "dist/body-label/fonts/OFL-M-PLUS-2.txt"]) {
  if (!inTarball.has(file)) {
    console.error(`FAIL ${file} is not in the tarball`);
    process.exit(1);
  }
}
console.log("ok   the body-label font and its licence are in the tarball");

const project = join(scratch, "project");
mkdirSync(project);
writeFileSync(join(project, "package.json"), JSON.stringify({ name: "consumer", private: true, type: "module" }));
run("npm", ["install", "--ignore-scripts", "--no-audit", "--no-fund", tarball], project);
writeFileSync(join(project, "check.mjs"), `
import assert from "node:assert/strict";
const root = await import("${pkg.name}");
assert.deepEqual([...root.PARTS], ${JSON.stringify(PARTS.map((part) => part.name))});
${PARTS.map((part) => `
{
  const pure = await import("${pkg.name}/${part.name}");
  for (const name of ${JSON.stringify(part.pure)}) assert.ok(name in pure, "${part.name} " + name);
  assert.equal(typeof globalThis.HTMLElement, "undefined", "the pure entry needs no DOM");
  ${part.run ?? ""}
}`).join("")}

// The elements and their definitions, on a stand-in DOM.
globalThis.HTMLElement = class {};
HTMLElement.prototype.attachShadow = function () { return {}; };
const taken = new Map();
globalThis.customElements = { get: (name) => taken.get(name), define: (name, ctor) => taken.set(name, ctor) };
${PARTS.filter((part) => part.tag).map((part) => `
{
  const element = await import("${pkg.name}/${part.name}/element");
  assert.equal(element.TAG, "${part.tag}");
  const define = await import("${pkg.name}/${part.name}/define");
  assert.equal(taken.get("${part.tag}"), element.${part.cls}, "importing define registers ${part.tag}");
  ${(part.also ?? []).map((one) => `assert.equal(taken.get("${one.tag}"), element.${one.cls}, "importing define registers ${one.tag}");`).join("\n  ")}
  assert.equal(define.${part.define}(), false, "a second call leaves the tag alone");
  const other = new Map([["${part.tag}", class {}], ${(part.also ?? []).map((one) => `["${one.tag}", class {}]`).join(", ")}]);
  assert.equal(define.${part.define}({ get: (n) => other.get(n), define: () => { throw new Error("must not define a taken tag"); } }), false);
}`).join("")}
console.log("ok   every entry imports, each tag is defined once and a taken tag is left alone");
`);
process.stdout.write(run("node", ["check.mjs"], project));

// Use the exported Biome config from the same installed package the family template will use.
copyFileSync(join(root, "templates/tooling/biome.template.json"), join(project, "biome.json"));
copyFileSync(join(root, "templates/tooling/gitignore"), join(project, ".gitignore"));
const biome = join(root, "node_modules", "@biomejs", "biome", "bin", "biome");
writeFileSync(join(project, "lint-smoke.ts"), 'export const value: string = "kazoku-ui";\n');
process.stdout.write(run("node", [biome, "lint", "lint-smoke.ts"], project));
console.log("ok   the family Biome config resolves from the installed package");

// Lint plus format: a repo that turns the formatter on in its own file formats by the preset's style (two spaces, double quotes, semicolons, 140 columns); the preset itself leaves it off.
writeFileSync(join(project, "biome.json"), JSON.stringify({ extends: ["@johnmorrisdotca/kazoku-ui/biome.json"], formatter: { enabled: true } }));
writeFileSync(join(project, "format-smoke.ts"), 'export const list = [1, 2, 3].map((one) => {\n  return `${one}`;\n});\n');
process.stdout.write(run("node", [biome, "check", "format-smoke.ts"], project));
writeFileSync(join(project, "format-smoke.ts"), "export const list = [1,2,3].map((one) => { return 'x' });\n");
if (spawnSync("node", [biome, "format", "format-smoke.ts"], { cwd: project, encoding: "utf8" }).status === 0) {
  console.error("FAIL the family Biome config with the formatter turned on accepted a badly formatted file");
  process.exit(1);
}
console.log("ok   the formatter, turned on in a repo's own Biome file, formats by the family's style");

const bytes = (file) => gzipSync(readFileSync(join(root, "dist", file))).length;
const files = ["print/pages.js", "print/tile.js", "print/qr.js", "print/words.js", "print/type.js", "print/css.js", "print/room.js", "print/sheet.js", "print/view.js", "print/index.js", "save-image/format.js", "save-image/render.js", "save-image/words.js", "save-image/element.js", "save-image/define.js", "speed-buttons/steps.js", "speed-buttons/words.js", "speed-buttons/styles.js", "speed-buttons/element.js", "speed-buttons/define.js", "address-state/address.js", "language-picker/languages.js", "language-picker/words.js", "language-picker/element.js", "language-picker/define.js", "shared/target.js", "shared/store.js", "theme-switch/theme.js", "theme-switch/words.js", "theme-switch/styles.js", "theme-switch/element.js", "theme-switch/define.js", "shared/base.js", "shared/scheme.js", "view-controls/math.js", "view-controls/address.js", "view-controls/words.js", "view-controls/controller.js", "view-controls/index.js", "view-controls/styles.js", "shared/adopt.js", "view-controls/element.js", "view-controls/define.js", "renderer/pixels.js", "renderer/scheduler.js", "renderer/cache.js", "renderer/stills.js", "renderer/renderer.js", "renderer/index.js", "testing/gestures.js", "testing/index.js", "replay-bar/state.js", "replay-bar/words.js", "replay-bar/styles.js", "replay-bar/index.js", "replay-bar/element.js", "replay-bar/define.js", "time-scrubber/scale.js", "time-scrubber/words.js", "time-scrubber/styles.js", "time-scrubber/index.js", "time-scrubber/element.js", "time-scrubber/define.js", "choice-buttons/choices.js", "choice-buttons/words.js", "choice-buttons/styles.js", "choice-buttons/select.js", "choice-buttons/index.js", "choice-buttons/element.js", "choice-buttons/define.js", "filter-bar/model.js", "filter-bar/words.js", "filter-bar/styles.js", "filter-bar/panel-styles.js", "filter-bar/panel.js", "filter-bar/index.js", "filter-bar/element.js", "filter-bar/define.js", "options-window/place.js", "options-window/words.js", "options-window/styles.js", "options-window/index.js", "options-window/element.js", "options-window/define.js", "wide-layout/wide.js", "wide-layout/words.js", "wide-layout/styles.js", "wide-layout/index.js", "wide-layout/element.js", "wide-layout/define.js", "page-frame/words.js", "page-frame/text.js", "page-frame/meta.js", "page-frame/html.js", "page-frame/check.js", "page-frame/link.js", "page-frame/styles.js", "page-frame/index.js", "page-frame/element.js", "page-frame/define.js", "clock/clock.js", "clock/slot.js", "clock/address.js", "clock/index.js", "pan-zoom/math.js", "pan-zoom/controller.js", "pan-zoom/index.js", "stack-layout/index.js", "scene/types.js", "scene/frame.js", "scene/compose.js", "scene/index.js", "body-label/layout.js", "body-label/label.js", "body-label/font.js", "body-label/index.js", "favourites/model.js", "favourites/store.js", "favourites/words.js", "favourites/element.js", "favourites/define.js"];
console.log(`ok   gzipped, no bundler: ${files.map((f) => `${f} ${bytes(f)}`).join(", ")} bytes`);
