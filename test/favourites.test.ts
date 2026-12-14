import assert from "node:assert/strict";
import { test } from "vitest";

import { createFavourites, favouriteId, filterFavourites, groupByKind, mergeFavourites, parseFavourites, safeLink, stringifyFavourites, titleIn, WORDS } from "../src/favourites/index.ts";

const memory = () => {
  const data = new Map<string, string>();
  return { data, getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => void data.set(key, value) };
};
let tick = 0;
const clock = () => new Date(Date.UTC(2026, 11, 1, 0, 0, tick++)).toISOString();
const make = (storage = memory()) => ({ storage, store: createFavourites({ key: "test", storage, now: clock }) });
const mars = { id: "wakusei:body:mars", title: "Mars", titleJa: "火星", href: "/mars" };

test("an id is the package, the kind and a key", () => {
  assert.equal(favouriteId("hoshi", "star", "HR2491"), "hoshi:star:HR2491");
  assert.equal(favouriteId(" chikyu ", "satellite", 25544), "chikyu:satellite:25544");
});

test("a saved favourite keeps its title, its link and its date, and is the same list after a reload", () => {
  const { storage, store } = make();
  store.add(mars);
  assert.equal(store.has(mars.id), true);
  const again = createFavourites({ key: "test", storage });
  assert.deepEqual(again.list().map((one) => [one.id, one.kind, one.title, one.titleJa, one.href]), [["wakusei:body:mars", "body", "Mars", "火星", "/mars"]]);
});

test("toggle saves then removes, and a removed one comes back with a fresh date and no note", () => {
  const { store } = make();
  assert.equal(store.toggle(mars), true);
  const first = store.get(mars.id);
  store.setNote(mars.id, "red");
  assert.equal(store.toggle(mars), false);
  assert.equal(store.has(mars.id), false);
  assert.equal(store.toggle(mars), true);
  assert.equal(store.get(mars.id)?.note, "");
  assert.ok(Date.parse(store.get(mars.id)?.added ?? "") > Date.parse(first?.added ?? ""));
});

test("adding one that is there again keeps its date and note", () => {
  const { store } = make();
  const first = store.add(mars);
  store.setNote(mars.id, "red planet");
  const again = store.add({ id: mars.id, title: "Mars" });
  assert.equal(again.added, first.added);
  assert.equal(again.note, "red planet");
  assert.equal(again.href, "/mars", "a link left out is the one it had");
});

test("the list is newest first, filtered by every word in either language, the kind or the note", () => {
  const { store } = make();
  store.add(mars);
  store.add({ id: "wakusei:body:titan", title: "Titan", titleJa: "タイタン", note: "has haze" });
  store.add({ id: "hoshi:star:M31", title: "Andromeda Galaxy", kind: "deep-sky" });
  assert.deepEqual(store.list().map((one) => one.title), ["Andromeda Galaxy", "Titan", "Mars"]);
  assert.deepEqual(store.filter("火星").map((one) => one.title), ["Mars"]);
  assert.deepEqual(store.filter("titan haze").map((one) => one.title), ["Titan"]);
  assert.deepEqual(store.filter("DEEP-SKY").map((one) => one.title), ["Andromeda Galaxy"]);
  assert.equal(store.filter("").length, 3);
  assert.deepEqual(groupByKind(store.list()).map((group) => [group.kind, group.items.length]), [["deep-sky", 1], ["body", 2]]);
});

test("subscribers hear each change, and a stopped one hears no more", () => {
  const { store } = make();
  const heard: string[] = [];
  const stop = store.subscribe((change) => heard.push(`${change.reason}:${change.id ?? ""}`));
  store.add(mars);
  store.setNote(mars.id, "x");
  store.remove(mars.id);
  store.remove(mars.id);
  stop();
  store.add(mars);
  assert.deepEqual(heard, ["add:wakusei:body:mars", "note:wakusei:body:mars", "remove:wakusei:body:mars"]);
});

test("export is a versioned file without removed ones, and import merges it back or replaces", () => {
  const { store } = make();
  store.add(mars);
  store.add({ id: "wakusei:body:titan", title: "Titan" });
  store.remove("wakusei:body:titan");
  const file = store.exportJson();
  assert.equal((JSON.parse(file) as { version: number }).version, 1);
  assert.deepEqual(parseFavourites(file).map((one) => one.id), ["wakusei:body:mars"]);
  const other = make().store;
  other.add({ id: "hoshi:star:M31", title: "Andromeda" });
  assert.equal(other.importJson(file), 1);
  assert.deepEqual(other.list().map((one) => one.id).sort(), ["hoshi:star:M31", "wakusei:body:mars"]);
  assert.equal(other.importJson(file, "replace"), 1);
  assert.deepEqual(other.list().map((one) => one.id), ["wakusei:body:mars"]);
  other.clear();
  assert.equal(other.importJson(file), 1, "a file brings back what was removed here");
  assert.deepEqual(other.list().map((one) => one.id), ["wakusei:body:mars"]);
  assert.equal(other.importJson("not json"), 0);
  assert.equal(other.importJson('{"items":[{"id":"","title":"x"},{"title":"y"},7]}'), 0);
});

test("stored text that is damaged is an empty list, and bad entries are dropped", () => {
  assert.deepEqual(parseFavourites(null), []);
  assert.deepEqual(parseFavourites("{"), []);
  assert.deepEqual(parseFavourites('{"items":"no"}'), []);
  const items = parseFavourites('[{"id":"a:b:c","title":"A"},{"id":"a:b:c","title":"A again"},{"id":"x","title":" "},{"id":5,"title":"n"}]');
  assert.deepEqual(items.map((one) => one.title), ["A again"]);
  assert.equal(items[0]?.kind, "b", "the kind is read from the id when it is missing");
});

test("a store whose storage throws still works for the visit", () => {
  const broken = { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); } };
  const store = createFavourites({ key: "k", storage: broken, now: clock });
  store.add(mars);
  assert.equal(store.has(mars.id), true);
  const none = createFavourites({ key: "k", storage: undefined, now: clock });
  none.add(mars);
  assert.equal(none.list().length, 1);
});

test("merging keeps the later change of each id, so a later removal stays removed", () => {
  const old = { id: "a:b:1", kind: "b", title: "Old", titleJa: "", href: "", note: "", added: "2026-01-01T00:00:00Z", updated: "2026-01-01T00:00:00Z" };
  const newer = { ...old, title: "New", updated: "2026-02-01T00:00:00Z" };
  assert.equal(mergeFavourites([old], [newer])[0]?.title, "New");
  assert.equal(mergeFavourites([newer], [old])[0]?.title, "New");
  const gone = { ...old, removed: true, updated: "2026-03-01T00:00:00Z" };
  assert.equal(mergeFavourites([newer], [gone])[0]?.removed, true);
  assert.equal(mergeFavourites([old], [{ ...old, id: "a:b:2" }]).length, 2);
});

test("sync pulls, merges, keeps and pushes, sends only through the adapter, and a failing adapter leaves the list as it was", async () => {
  const { store } = make();
  store.add(mars);
  assert.equal(await store.sync(), 1, "with no adapter there is nothing to do");
  const remote = parseFavourites(stringifyFavourites([{ id: "hoshi:star:M31", kind: "star", title: "Andromeda", titleJa: "", href: "", note: "", added: "2026-12-01T00:00:00Z", updated: "2026-12-01T00:00:00Z" }]));
  const pushed: string[][] = [];
  store.setSync({ pull: async () => remote, push: async (items) => void pushed.push(items.map((one) => one.id).sort()) });
  assert.equal(await store.sync(), 2);
  assert.deepEqual(pushed, [["hoshi:star:M31", "wakusei:body:mars"]]);
  assert.equal(store.has("hoshi:star:M31"), true);
  store.setSync({ pull: async () => { throw new Error("offline"); }, push: async () => undefined });
  await assert.rejects(() => store.sync(), /offline/);
  assert.equal(store.list().length, 2);
});

test("clear removes all of them at once and a title falls back to English", () => {
  const { store } = make();
  store.add(mars);
  store.add({ id: "a:b:c", title: "Only English" });
  store.clear();
  assert.equal(store.list().length, 0);
  assert.equal(titleIn({ title: "Only English", titleJa: "" }, "ja"), "Only English");
  assert.equal(titleIn({ title: "Mars", titleJa: "火星" }, "ja"), "火星");
  assert.deepEqual(filterFavourites([], "x"), []);
});

test("a link is safe only when it is http, https or relative", () => {
  assert.deepEqual(["/mars", "mars.html?x=1", "https://a.example/b", "http://a.example", "javascript:alert(1)", "data:text/html,x", " ", ""].map(safeLink), ["/mars", "mars.html?x=1", "https://a.example/b", "http://a.example", "", "", "", ""]);
});

test("every label is in both languages", () => {
  assert.deepEqual(Object.keys(WORDS.en).sort(), Object.keys(WORDS.ja).sort());
  assert.deepEqual(Object.keys(WORDS.fr).sort(), Object.keys(WORDS.en).sort());
  for (const key of Object.keys(WORDS.en) as (keyof typeof WORDS.en)[]) {
    const [en, ja] = [WORDS.en[key], WORDS.ja[key]] as unknown[];
    assert.equal(typeof en, typeof ja, key);
    const say = (word: unknown): unknown => (typeof word === "function" ? (word as (text: string) => string)("Mars") : word);
    assert.notEqual(say(en), say(ja), key);
    assert.equal(typeof WORDS.fr[key], typeof en, key);
  }
});
