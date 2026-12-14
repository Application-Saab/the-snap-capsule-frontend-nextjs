// Page text in several languages. All text lives in locales/<language>.json
// (en.json is the source; de, fr, es, it, ja mirror it). Components read it
// with useMessages() (lib/locale.js); each page gets only its own language
// from the server (lib/messages.server.js), with English filling any gap.
//
// Adding or changing text: edit locales/en.json, add the same keys to every
// other language file, then run `npm run i18n:check`.
import en from "../locales/en.json";

export const EN = en;

/** "Hello {name}" + { name: "Asha" } → "Hello Asha". */
export function fmt(text, vars = {}) {
  return String(text).replace(/\{(\w+)\}/g, (match, key) => (vars[key] !== undefined ? String(vars[key]) : match));
}

const isObject = (value) => value && typeof value === "object" && !Array.isArray(value);

/**
 * `base` with `override` on top. Objects merge key by key; anything else
 * (text, lists) is replaced whole when the override has it. Missing keys
 * keep the base (English) value.
 */
export function mergeMessages(base, override) {
  if (!isObject(override)) return override === undefined ? base : override;
  const out = { ...base };
  for (const [key, value] of Object.entries(override)) {
    out[key] = isObject(value) && isObject(base[key]) ? mergeMessages(base[key], value) : value;
  }
  return out;
}
