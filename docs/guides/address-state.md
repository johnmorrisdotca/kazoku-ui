---
title: Address state
section: how-to
order: 7
description: Keep choices in the page address with replaceState, so that a reload, a copied link or a second tab restores them, without an element or history entries.
---

The address state module reads, writes and watches URL parameters with `replaceState`, so a reload, a copied link or a second tab restores the same choices, and changing a choice adds no history entry. It has no element and does not touch the DOM on import, so it can be imported on a server. The theme switch, language picker and view controls store their choices with it.

![The address demo: a name, a size and dots kept in the address beside the theme switch and the language picker](../images/address-light.webp)

## Use it

In a page, `createAddressState` needs no options. These examples pass it a stand-in for `window`, as the module's own tests do:

```js
import { createAddressState } from "@johnmorrisdotca/kazoku-ui/address-state";

const where = { search: "?theme=dark&hash=kept", pathname: "/app", hash: "#top" };
const host = {
  location: where,
  history: { state: null, replaceState(_state, _unused, url) { where.search = url.includes("?") ? url.slice(url.indexOf("?"), url.includes("#") ? url.indexOf("#") : undefined) : ""; } },
};
const state = createAddressState({ defaults: { size: "m" }, delay: 0, host });
const heard = [];
state.subscribe(({ key, value, previous, source }) => heard.push(`${key}:${previous}>${value}:${source}`));

console.log(state.get("size"), state.get("theme"), state.has("size"), state.has("theme"));
state.set("size", "l");
console.log(where.search, state.get("size"));
state.set("size", "m");
console.log(where.search);
state.setMany({ name: "Ada", dots: 3 });
console.log(where.search, JSON.stringify(state.all()));
state.remove("name");
console.log(heard.join(" "));
state.destroy();
// m dark false true
// ?theme=dark&hash=kept&size=l l
// ?theme=dark&hash=kept
// ?theme=dark&hash=kept&name=Ada&dots=3 {"theme":"dark","hash":"kept","name":"Ada","dots":"3"}
// size:null>l:set size:l>null:set name:null>Ada:set dots:null>3:set name:Ada>null:set
```

## `createAddressState(options?)`

Options:

- `defaults`: each key's default value. A value equal to the default is removed from the address, and `get` returns the default when the address has no value.
- `delay`: how long a write waits, in milliseconds (default 250; 0 writes immediately).
- `host`: a stand-in for `window`, for tests.

| Method | What it does |
|---|---|
| `get(key)` | The current value: a pending change, else the address, else the default, else `null`. |
| `has(key)` | Whether the address (or a pending change) has the key. |
| `all()` | Every parameter, as `get` returns it. |
| `set(key, value)`, `setMany({ ... })`, `remove(key)` | A string or number sets the value; `null`, `undefined` or the default removes the key. Subscribers are called immediately and the address is written after the delay. `setMany` is a single write. |
| `subscribe(listener, keys?)` | Calls `listener` on every change made through any state object on this page, and on back and forward navigation. `keys` limits it to those keys. Returns a function that unsubscribes. |
| `flush()`, `destroy()` | Write pending changes now; `destroy` also stops listening. |

A change is `{ key, value, previous, source }`. `value` and `previous` are what the address contains (`null` if the key is absent), and `source` is `set` or `navigation`. Setting a value the address already has does not notify subscribers.

## Writes

The address is updated in place with `replaceState`. The path, `#hash` and order of the other parameters do not change. Changes within the delay are combined into one write, so a slider or text box stays within Safari's limit of 100 changes in 30 seconds. If a write fails, the latest values are written again a second later. If that also fails, one warning is logged to the console and there are no further retries. On a page that cannot change its address (a sandboxed frame), nothing throws. An element removed from the page writes any pending choice first.

## Smaller functions

If you only need the pure functions, they are exported:

```js
import { applyParams, createAddressWriter, readParam, readParams } from "@johnmorrisdotca/kazoku-ui/address-state";

console.log(JSON.stringify(readParams("?a=1&a=2&b=x")), readParam("b", "?a=1&b=x"), readParam("c", "?a=1"));
console.log(applyParams("?a=1&size=m", { size: "l", a: null }, { size: "m" }));
console.log(JSON.stringify(applyParams("?size=l", { size: "m" }, { size: "m" })));

const where = { search: "", pathname: "/", hash: "" };
const host = { location: where, history: { state: null, replaceState(_s, _u, url) { where.search = url.slice(url.indexOf("?")); } } };
const writer = createAddressWriter({ delay: 0, host });
writer.write((search) => applyParams(search, { zoom: 2 }));
console.log(where.search);
// {"a":"1","b":"x"} x null
// ?size=l
// ""
// ?zoom=2
```

- `readParams(search?)` and `readParam(key, search?)`: read the parameters of an address. For a repeated parameter, the first one wins.
- `applyParams(search, changes, defaults?)`: returns the search string with the changes applied (such as `?a=1`, or an empty string). Every write uses this pure function.
- `createAddressWriter({ delay, host })`: returns `write(compute)`, `flush()` and `cancel()`. `compute` receives the search string at the time of writing, and of several calls within the delay only the latest runs. The view controls write their address with this.

The types are `AddressState`, `AddressStateOptions`, `AddressChange`, `AddressValue`, `AddressHost`, `AddressWriter` and `AddressWriterOptions`. `AddressHost` is the part of `window` that a stand-in needs: `location` and `history.replaceState`, with optional `popstate` listeners.

## The readings switch

All the family's packages use the same names for the readings switch, which shows small kana readings beside kanji (ふりがな, furigana): `?readings=on` in the address and `kazoku-readings` on the device. Each package draws its own switch among its display options (not in the view controls, which are for the camera), shows it only where there is kanji to read, and labels it with the interface label `readings`: Readings in English, ふりがな in Japanese (`WORDS` from `@johnmorrisdotca/kazoku-ui/interface`). Readings are off by default and on when the address has the key.

```js
import { applyParams, readingsParams, readReadings } from "@johnmorrisdotca/kazoku-ui/address-state";
import { WORDS } from "@johnmorrisdotca/kazoku-ui/interface";

console.log(readReadings({ search: "?lang=ja&readings=on" }), readReadings({ search: "?lang=ja" }));
console.log(applyParams("?lang=ja", readingsParams(true)), JSON.stringify(applyParams("?readings=on", readingsParams(false))));
console.log(WORDS.en.readings, WORDS.ja.readings);
// true false
// ?lang=ja&readings=on ""
// Readings ふりがな
```

- `readReadings({ search, storage })`: whether readings start on. The address takes precedence: `on`, `1`, `true`, `yes` or the bare key (`?readings`) mean on; `off`, `0`, `false` and `no` mean off; other values are ignored. Next comes the choice stored on the device, and otherwise readings are off.
- `readingsParams(on)`: the change to the address, `{ readings: "on" }` or `{ readings: null }`, for `applyParams` or a state's `setMany`.
- `keepReadings(on)`: stores the choice on the device. Call it only when the user presses the switch, so that opening a shared link does not change the user's own setting.
- `parseReadings(value)` parses an address value, `readingsStorage()` returns this browser's localStorage (or nothing if it is blocked), and `READINGS_KEY`, `READINGS_ON` and `READINGS_STORAGE_KEY` are the names.

The choice is written to the address only while the switch is shown, so a page without kanji does not add `readings` to its links. The first package to use it is hoshi-stars, for its Chinese sky in Japanese.

## In the family's parts

An element's `address` attribute uses the same functions, with its own keys: `?theme=`, `?lang=`, `?yaw=`, `?tilt=`, `?zoom=`, `?pace=`. Several parts on one page share the address and stay in sync, because every state object on the page is notified of every change. See [View controls](view-controls.md) for the view's keys and `address-keys` to rename them.

## At a glance

`createAddressState({ defaults })` keeps choices in the address without an element, with `get`, `set`, `remove`, `subscribe` and `flush`. It writes with `replaceState`: there is no history entry, changes within a quarter of a second are written together, default values are removed, and other parameters and the hash are kept. It also notifies subscribers on back and forward navigation. The theme switch, language picker and view controls store their choices with it.

```js no-run
import { createAddressState } from "@johnmorrisdotca/kazoku-ui/address-state";

const state = createAddressState({ defaults: { size: "m" } });
state.set("size", "l"); // ?size=l
state.subscribe(({ key, value }) => redraw(key, value));
```

See [docs/address-state.md](../address-state.md); the demo's `address.html` shows it.
