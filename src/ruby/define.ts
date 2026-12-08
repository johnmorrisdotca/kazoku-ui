import { RubyElement, TAG } from "./element.ts";

/** Registers the ruby element. Returns false when the tag is already taken. */
export function defineRuby(registry: CustomElementRegistry = customElements): boolean {
  if (registry.get(TAG) !== undefined) return false;
  registry.define(TAG, RubyElement);
  return true;
}

defineRuby();
