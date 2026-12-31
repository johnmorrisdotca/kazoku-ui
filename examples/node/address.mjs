import { createAddressState } from "@johnmorrisdotca/kazoku-ui/address-state";

const where = { search: "", pathname: "/", hash: "", written: [] };
const host = {
  location: where,
  history: { state: null, replaceState(_state, _unused, url) { where.search = url.includes("?") ? url.slice(url.indexOf("?")) : ""; where.written.push(url); } },
};
const state = createAddressState({ defaults: { size: "m" }, delay: 0, host });
state.set("size", "l");
console.log(where.search, state.get("size"));
state.set("size", "m");
console.log(JSON.stringify(where.search), state.get("size"));
// ?size=l l
// "" m
