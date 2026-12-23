---
title: Address state
section: how-to
order: 7
description: Keep choices in the page's address with replaceState so a reload, a copied link or a second tab comes back to the same choices, with no element and no history entries.
---

Address state reads, writes and watches URL parameters with `replaceState`, so a reload, a copied link or a second tab comes back to the same choices, and a choice adds nothing to the history. It has no element and no DOM at import, so it imports on a server. The theme switch, the language picker and the view controls keep their choices through it.

![The address demo: a name, a size and dots kept in the address beside the theme switch and the language picker](../images/address-light.webp)

## Use it

In a page, `createAddressState` needs no options. These examples pass it a stand-in for `window`, which is also how its own tests run:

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

Options: `defaults` (a key's start: a value equal to it leaves the address, and `get` gives it when the address has none), `delay` (milliseconds a write waits, 250 by default, 0 writes at once) and `host` (a stand-in for `window`, for a test).

| Method | |
|---|---|
| `get(key)` | The value as the page will have it: a change still waiting counts, else the address, else the default, else `null`. |
| `has(key)` | Whether the address (or a change waiting) holds the key. |
| `all()` | Every parameter as `get` sees them. |
| `set(key, value)`, `setMany({ ... })`, `remove(key)` | A string or number sets; `null`, `undefined` or the default takes off. Subscribers are called at once; the address is written after the delay. `setMany` is one write. |
| `subscribe(listener, keys?)` | Calls `listener` on every change made through a state on this page, and when the reader goes back or forward. `keys` limits it. Returns the function that stops it. |
| `flush()`, `destroy()` | Write what waits now; `destroy` also stops listening. |

A change is `{ key, value, previous, source }`: `value` and `previous` are what the address holds (`null` when the key is not there), and `source` is `set` or `navigation`. A change that sets what the address already holds is not announced.

## Writes

The address is changed in place with `replaceState`. The path, the `#hash` and the order of the other parameters stay the same. Changes within the delay are one write, so a slider or a text box stays under Safari's limit of a hundred changes in thirty seconds. If a write fails, the latest choice is written a second later. If that fails too, the console shows one warning, and there is no further try. On a page that cannot change its address (a sandboxed frame), nothing throws. When an element is removed from the page, it writes a choice that was still waiting.

## Smaller pieces

The pure functions are exported for a page that needs only them:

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

- `readParams(search?)` and `readParam(key, search?)`: the parameters of an address; the first of a repeated one.
- `applyParams(search, changes, defaults?)`: a search string with the changes made (`?a=1` or an empty string), the pure function behind every write.
- `createAddressWriter({ delay, host })`: `write(compute)`, `flush()`, `cancel()`. `compute` gets the search string when the write happens, and the latest of the calls inside the delay is the one that runs. The view controls write their address through this.

The types are `AddressState`, `AddressStateOptions`, `AddressChange`, `AddressValue`, `AddressHost`, `AddressWriter` and `AddressWriterOptions`; `AddressHost` is the part of `window` a stand-in needs: `location` and `history.replaceState`, with optional `popstate` listeners.

## The readings switch

The whole family uses the same names for a page's readings switch, which shows the small kana readings beside kanji (ふりがな, furigana): `?readings=on` in the address, and `kazoku-readings` on the device. A package draws its own switch with its display options (not in the view controls, which are for the camera), shows it only where there is kanji to read, and labels it with the interface word `readings`: Readings in English, ふりがな in Japanese (`WORDS` from `@johnmorrisdotca/kazoku-ui/interface`). The readings are off by default and on when the address holds the key.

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

- `readReadings({ search, storage })`: whether the readings start on. The address comes first: `on`, `1`, `true`, `yes` or the bare key (`?readings`) mean on, `off`, `0`, `false` or `no` mean off, and any other value is ignored. Next comes the choice stored on this device, and otherwise the readings are off.
- `readingsParams(on)`: the address change, `{ readings: "on" }` or `{ readings: null }`, for `applyParams` or a state's `setMany`.
- `keepReadings(on)`: stores the choice on the device. Call it only when the reader presses the switch, so a link someone sent does not change the reader's own choice.
- `parseReadings(value)` reads an address value, `readingsStorage()` is this browser's localStorage (or nothing where it is blocked), and `READINGS_KEY`, `READINGS_ON` and `READINGS_STORAGE_KEY` are the names.

The choice is written back to the address only while the switch is shown, so a page with no kanji to read gets no `readings` in its links. The first user is hoshi-stars' Chinese sky in Japanese.

## In the family's parts

The element's own `address` attribute uses the same pieces, with its own keys: `?theme=`, `?lang=`, `?yaw=`, `?tilt=`, `?zoom=`, `?speed=`. Several parts on one page share the address and stay in step, because every state on the page is told of every change. See [View controls](view-controls.md) for the view's keys and `address-keys` to rename them.

## At a glance

Choices kept in the address, without an element: `createAddressState({ defaults })` with `get`, `set`, `remove`, `subscribe` and `flush`, writing with `replaceState` (no history entry, one write for the changes of a quarter of a second, a value at its default leaves the address, other parameters and the hash kept), and hearing back and forward. The theme switch, the language picker and the view controls keep their choices through it.

```js no-run
import { createAddressState } from "@johnmorrisdotca/kazoku-ui/address-state";

const state = createAddressState({ defaults: { size: "m" } });
state.set("size", "l"); // ?size=l
state.subscribe(({ key, value }) => redraw(key, value));
```

See [docs/address-state.md](../address-state.md); the demo's `address.html` shows it.
