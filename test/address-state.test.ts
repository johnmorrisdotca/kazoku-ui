import assert from "node:assert/strict";
import { test, vi } from "vitest";

import { applyParams, createAddressState, createAddressWriter, readParam, readParams, type AddressChange, type AddressHost } from "../src/address-state/address.ts";
import { keepReadings, parseReadings, READINGS_KEY, READINGS_STORAGE_KEY, readingsParams, readReadings } from "../src/address-state/readings.ts";
import { WORDS } from "../src/interface/words.ts";

/** A stand-in page: an address, a history that only replaces, and the back button. */
function page(url = "/p?x=1#top") {
  const listeners = new Set<() => void>();
  const log: string[] = [];
  const host = {
    location: { search: "", pathname: "", hash: "" },
    history: {
      state: null as unknown,
      replaceState(_state: unknown, _unused: string, next: string) {
        log.push(next);
        go(next);
      },
    },
    addEventListener: (_type: "popstate", listener: () => void) => void listeners.add(listener),
    removeEventListener: (_type: "popstate", listener: () => void) => void listeners.delete(listener),
  } satisfies AddressHost;
  function go(next: string) {
    const parsed = new URL(next, "http://x");
    host.location.search = parsed.search;
    host.location.pathname = parsed.pathname;
    host.location.hash = parsed.hash;
  }
  go(url);
  return { host, log, listeners, back: (to: string) => { go(to); for (const listener of [...listeners]) listener(); } };
}

test("the parameters of an address", () => {
  assert.deepEqual(readParams("?a=1&b=two&a=3"), { a: "1", b: "two" });
  assert.deepEqual(readParams(""), {});
  assert.equal(readParam("b", "?a=1&b=two"), "two");
  assert.equal(readParam("c", "?a=1"), null);
});

test("a change sets, replaces or takes off a parameter and keeps the others in their order", () => {
  assert.equal(applyParams("", { a: "1" }), "?a=1");
  assert.equal(applyParams("?x=1&a=1&y=2", { a: "2" }), "?x=1&a=2&y=2");
  assert.equal(applyParams("?x=1&a=1", { a: null }), "?x=1");
  assert.equal(applyParams("?a=1", { a: undefined }), "");
  assert.equal(applyParams("?a=1", { a: 2.5, b: 0 }), "?a=2.5&b=0");
});

test("a value equal to its default leaves the address plain", () => {
  assert.equal(applyParams("?size=l", { size: "m" }, { size: "m" }), "");
  assert.equal(applyParams("", { size: "m", dots: "1" }, { size: "m" }), "?dots=1");
  assert.equal(applyParams("", { n: 3 }, { n: "3" }), "");
});

test("a writer replaces the address in place, keeping the path and the hash, and says nothing when nothing changed", () => {
  const { host, log } = page("/p?x=1#top");
  const writer = createAddressWriter({ delay: 0, host });
  writer.write((search) => applyParams(search, { a: "1" }));
  assert.deepEqual(log, ["/p?x=1&a=1#top"]);
  writer.write((search) => search);
  assert.equal(log.length, 1);
});

test("calls inside the delay are one write, made with the latest, and flush and cancel", () => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  try {
    const { host, log } = page("/p");
    const writer = createAddressWriter({ delay: 250, host });
    writer.write((search) => applyParams(search, { a: "1" }));
    writer.write((search) => applyParams(search, { a: "2" }));
    writer.write((search) => applyParams(search, { a: "3" }));
    assert.deepEqual(log, []);
    vi.advanceTimersByTime(249);
    assert.deepEqual(log, []);
    vi.advanceTimersByTime(1);
    assert.deepEqual(log, ["/p?a=3"]);
    writer.write((search) => applyParams(search, { a: "4" }));
    writer.flush();
    assert.deepEqual(log, ["/p?a=3", "/p?a=4"]);
    writer.write((search) => applyParams(search, { a: "5" }));
    writer.cancel();
    vi.advanceTimersByTime(1000);
    assert.equal(log.length, 2);
  } finally {
    vi.useRealTimers();
  }
});

test("an address that cannot be changed does not throw", () => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
  try {
    const { host } = page("/p");
    host.history.replaceState = () => {
      throw new Error("sandboxed");
    };
    const writer = createAddressWriter({ delay: 0, host });
    assert.doesNotThrow(() => writer.write((search) => applyParams(search, { a: "1" })));
    assert.doesNotThrow(() => vi.advanceTimersByTime(1000));
  } finally {
    warn.mockRestore();
    vi.useRealTimers();
  }
});

test("a write the page refuses is kept and tried once more after a second, and a newer write in that second is the one tried", () => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  try {
    const { host, log } = page("/p");
    const real = host.history.replaceState.bind(host.history);
    let refusals = 1;
    host.history.replaceState = (state: unknown, unused: string, next: string) => {
      if (refusals > 0) {
        refusals -= 1;
        throw new Error("SecurityError: too many calls");
      }
      real(state, unused, next);
    };
    const writer = createAddressWriter({ delay: 250, host });
    writer.write((search) => applyParams(search, { pace: "0.5" }));
    vi.advanceTimersByTime(250);
    assert.deepEqual(log, [], "refused");
    vi.advanceTimersByTime(999);
    assert.deepEqual(log, []);
    vi.advanceTimersByTime(1);
    assert.deepEqual(log, ["/p?pace=0.5"], "tried again after a second");
    // refused again, then a newer choice inside the second: the newer one is written
    refusals = 1;
    writer.write((search) => applyParams(search, { pace: null }));
    vi.advanceTimersByTime(250);
    writer.write((search) => applyParams(search, { pace: "2" }));
    vi.advanceTimersByTime(1000);
    assert.deepEqual(log, ["/p?pace=0.5", "/p?pace=2"]);
  } finally {
    vi.useRealTimers();
  }
});

test("a page that refuses twice is left alone after one warning, with no timer kept", () => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
  try {
    const { host } = page("/p");
    let tries = 0;
    host.history.replaceState = () => {
      tries += 1;
      throw new Error("sandboxed");
    };
    const writer = createAddressWriter({ delay: 250, host });
    writer.write((search) => applyParams(search, { a: "1" }));
    vi.advanceTimersByTime(250);
    vi.advanceTimersByTime(1000);
    assert.equal(tries, 2);
    assert.equal(warn.mock.calls.length, 1);
    vi.advanceTimersByTime(60_000);
    assert.equal(tries, 2, "no timer left that tries again");
    // a later write is tried the same way, and the warning is not repeated
    writer.write((search) => applyParams(search, { a: "2" }));
    vi.advanceTimersByTime(250);
    vi.advanceTimersByTime(1000);
    assert.equal(tries, 4);
    assert.equal(warn.mock.calls.length, 1);
  } finally {
    warn.mockRestore();
    vi.useRealTimers();
  }
});

test("a state reads what is in the address, gives a default, and sees its own change at once", () => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  try {
    const { host, log } = page("/p?size=l");
    const state = createAddressState({ host, defaults: { size: "m", dots: "0" } });
    assert.equal(state.get("size"), "l");
    assert.equal(state.get("dots"), "0");
    assert.equal(state.get("nope"), null);
    assert.equal(state.has("size"), true);
    assert.equal(state.has("dots"), false);
    state.set("name", "Ann");
    assert.equal(state.get("name"), "Ann");
    assert.deepEqual(state.all(), { size: "l", name: "Ann" });
    assert.deepEqual(log, [], "written after the delay, not at once");
    state.set("size", "m");
    assert.equal(state.get("size"), "m");
    assert.equal(state.has("size"), false);
    vi.advanceTimersByTime(250);
    assert.deepEqual(log, ["/p?name=Ann"]);
  } finally {
    vi.useRealTimers();
  }
});

test("with no delay each change is written at once, and setMany is one write", () => {
  const { host, log } = page("/p");
  const state = createAddressState({ host, delay: 0 });
  state.set("a", 1);
  state.setMany({ b: "2", c: "3" });
  state.remove("a");
  assert.deepEqual(log, ["/p?a=1", "/p?a=1&b=2&c=3", "/p?b=2&c=3"]);
});

test("a subscriber hears each change, with what it was; one that did not change is not heard", () => {
  const { host } = page("/p?a=1");
  const state = createAddressState({ host, delay: 0, defaults: { d: "x" } });
  const heard: AddressChange[] = [];
  const stop = state.subscribe((change) => heard.push(change));
  state.set("a", "2");
  state.set("a", "2");
  state.set("b", "new");
  state.remove("a");
  state.set("d", "x");
  assert.deepEqual(heard, [
    { key: "a", value: "2", previous: "1", source: "set" },
    { key: "b", value: "new", previous: null, source: "set" },
    { key: "a", value: null, previous: "2", source: "set" },
  ]);
  stop();
  state.set("b", "again");
  assert.equal(heard.length, 3);
});

test("subscribers can be limited to some keys, and states of one page hear each other", () => {
  const { host } = page("/p");
  const one = createAddressState({ host, delay: 0 });
  const two = createAddressState({ host, delay: 0 });
  const heard: string[] = [];
  one.subscribe((change) => heard.push(change.key), ["theme"]);
  two.set("theme", "dark");
  two.set("lang", "ja");
  assert.deepEqual(heard, ["theme"]);
});

test("going back or forward is heard, once, as navigation", () => {
  const { host, back, listeners } = page("/p?a=1&b=2");
  const state = createAddressState({ host, delay: 0 });
  const heard: AddressChange[] = [];
  const stop = state.subscribe((change) => heard.push(change));
  assert.equal(listeners.size, 1);
  state.set("a", "9");
  heard.length = 0;
  back("/p?a=1&c=3");
  assert.deepEqual(
    heard.sort((x, y) => x.key.localeCompare(y.key)),
    [
      { key: "a", value: "1", previous: "9", source: "navigation" },
      { key: "b", value: null, previous: "2", source: "navigation" },
      { key: "c", value: "3", previous: null, source: "navigation" },
    ],
  );
  assert.equal(state.get("c"), "3");
  stop();
  assert.equal(listeners.size, 0, "the back-and-forward listener goes with the last subscriber");
});

test("destroy writes what waits and stops listening", () => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  try {
    const { host, log, listeners } = page("/p");
    const state = createAddressState({ host });
    state.subscribe(() => undefined);
    state.set("a", "1");
    assert.deepEqual(log, []);
    state.destroy();
    assert.deepEqual(log, ["/p?a=1"]);
    assert.equal(listeners.size, 0);
  } finally {
    vi.useRealTimers();
  }
});

test("the readings switch has one spelling: ?readings=on, off by default, the address before a press kept on the device", () => {
  assert.equal(READINGS_KEY, "readings");
  assert.equal(parseReadings(null), undefined);
  assert.equal(parseReadings(""), true, "the key with no value is on");
  for (const on of ["on", "1", "true", "yes", "ON", " Yes "]) assert.equal(parseReadings(on), true, on);
  for (const off of ["off", "0", "false", "no", "OFF", " No "]) assert.equal(parseReadings(off), false, off);
  for (const other of ["maybe", "2", "nein", "いいえ", "o n"]) assert.equal(parseReadings(other), undefined, `${other} says nothing`);
  const store = (value: string | null) => ({ getItem: (key: string) => (key === READINGS_STORAGE_KEY ? value : null) });
  assert.equal(readReadings(), false, "off by default");
  assert.equal(readReadings({ search: "?readings=on" }), true);
  assert.equal(readReadings({ search: "?x=1", storage: store("on") }), true, "a press kept on the device");
  assert.equal(readReadings({ search: "?x=1", storage: store("off") }), false);
  assert.equal(readReadings({ search: "?readings=off", storage: store("on") }), false, "a link that says off wins");
  assert.equal(readReadings({ search: "?readings=on", storage: store("off") }), true, "a link that says on wins");
  assert.equal(readReadings({ search: "?readings=no", storage: store("on") }), false, "no is off");
  assert.equal(readReadings({ search: "?readings=maybe", storage: store("on") }), true, "a value that says nothing leaves it to the device");
  assert.equal(readReadings({ search: "?readings=maybe" }), false, "and with nothing kept, off");
  assert.equal(readReadings({ storage: { getItem: () => { throw new Error("blocked"); } } }), false, "a store that throws is empty");
  assert.equal(applyParams("?x=1", readingsParams(true)), "?x=1&readings=on");
  assert.equal(applyParams("?x=1&readings=on", readingsParams(false)), "?x=1");
  const kept = new Map<string, string>();
  const before = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { setItem: (key: string, value: string) => void kept.set(key, value) } });
  try {
    keepReadings(true);
    assert.equal(kept.get(READINGS_STORAGE_KEY), "on");
    keepReadings(false);
    assert.equal(kept.get(READINGS_STORAGE_KEY), "off");
  } finally {
    if (before) Object.defineProperty(globalThis, "localStorage", before);
    else delete (globalThis as { localStorage?: unknown }).localStorage;
  }
  assert.equal(WORDS.en.readings, "Readings");
  assert.equal(WORDS.ja.readings, "ふりがな");
});

test("a key that every object has is read like any other", () => {
  assert.deepEqual(readParams("?constructor=1&toString=2"), { constructor: "1", toString: "2" });
  const { host } = page("/p");
  const state = createAddressState({ host, delay: 0 });
  assert.equal(state.get("constructor"), null);
  assert.equal(state.has("toString"), false);
});

test("a choice whose write is refused once is still written when it is tried again", () => {
  vi.useFakeTimers();
  try {
    const { host, log } = page("/p");
    const replace = host.history.replaceState;
    let refusals = 1;
    host.history.replaceState = (state, unused, url) => {
      if (refusals-- > 0) throw new Error("too many");
      replace(state, unused, url);
    };
    const state = createAddressState({ host, delay: 0 });
    state.set("theme", "dark");
    assert.equal(state.get("theme"), "dark");
    vi.advanceTimersByTime(1000);
    assert.deepEqual(log, ["/p?theme=dark"]);
  } finally {
    vi.useRealTimers();
  }
});

test("a choice given up after two refused writes does not come back", () => {
  vi.useFakeTimers();
  const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
  try {
    const { host, log, back } = page("/p");
    const replace = host.history.replaceState;
    let refused = true;
    host.history.replaceState = (state, unused, url) => {
      if (refused) throw new Error("sandboxed");
      replace(state, unused, url);
    };
    const state = createAddressState({ host, delay: 0 });
    state.subscribe(() => undefined);
    state.set("theme", "dark");
    vi.advanceTimersByTime(1000);
    refused = false;
    back("/p?theme=light");
    assert.equal(state.get("theme"), "light");
    state.set("size", "l");
    assert.deepEqual(log, ["/p?theme=light&size=l"]);
    state.destroy();
  } finally {
    warn.mockRestore();
    vi.useRealTimers();
  }
});
