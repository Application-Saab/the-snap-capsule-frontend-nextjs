// Checks every locales/<lang>.json against locales/en.json:
// same keys, same list lengths, and the same {placeholders} in each text.
// Run with: npm run i18n:check
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "locales");
const load = (f) => JSON.parse(readFileSync(join(dir, f), "utf8"));
const en = load("en.json");
const vars = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");

function compare(base, other, path, problems) {
  if (Array.isArray(base)) {
    if (!Array.isArray(other)) return problems.push(`${path}: should be a list`);
    if (other.length !== base.length) problems.push(`${path}: has ${other.length} items, English has ${base.length}`);
    base.forEach((v, i) => i < other.length && compare(v, other[i], `${path}[${i}]`, problems));
  } else if (base && typeof base === "object") {
    if (!other || typeof other !== "object" || Array.isArray(other)) return problems.push(`${path}: should be an object`);
    for (const k of Object.keys(base)) {
      if (!(k in other)) problems.push(`${path}.${k}: missing (English text will be shown)`);
      else compare(base[k], other[k], `${path}.${k}`, problems);
    }
    for (const k of Object.keys(other)) if (!(k in base)) problems.push(`${path}.${k}: not in English file`);
  } else if (typeof base === "string") {
    if (typeof other !== "string") problems.push(`${path}: should be text`);
    else if (!other.trim()) problems.push(`${path}: is empty`);
    else if (vars(base) !== vars(other)) problems.push(`${path}: placeholders {${vars(other)}} should be {${vars(base)}}`);
  }
}

let failed = false;
for (const file of readdirSync(dir).filter((f) => f.endsWith(".json") && f !== "en.json")) {
  const problems = [];
  compare(en, load(file), file.replace(".json", ""), problems);
  if (problems.length) {
    failed = true;
    console.log(`✗ ${file}\n  ` + problems.join("\n  "));
  } else console.log(`✓ ${file}`);
}
// Country files (locales/markets/<id>.json) replace parts of the English
// text for one country page. Every key must exist in en.json (catches typos;
// "local" holds the country's own sections and is free-form). Lists may have
// another length, since they replace the English list whole.
function checkMarket(base, other, path, problems) {
  if (Array.isArray(other)) {
    if (!Array.isArray(base)) return problems.push(`${path}: is a list, English has no list here`);
    other.forEach((v, i) => checkMarket(base[0], v, `${path}[${i}]`, problems));
  } else if (other && typeof other === "object") {
    if (!base || typeof base !== "object") return problems.push(`${path}: is an object, English has none here`);
    for (const k of Object.keys(other)) {
      if (path === "" && k === "local") continue;
      if (!(k in base)) problems.push(`${path ? path + "." : ""}${k}: not in English file`);
      else checkMarket(base[k], other[k], `${path ? path + "." : ""}${k}`, problems);
    }
  } else if (typeof other === "string") {
    if (!other.trim()) problems.push(`${path}: is empty`);
    else if (typeof base === "string" && vars(base) !== vars(other)) problems.push(`${path}: placeholders {${vars(other)}} should be {${vars(base)}}`);
  }
}
const marketDir = join(dir, "markets");
let marketFiles = [];
try {
  marketFiles = readdirSync(marketDir).filter((f) => f.endsWith(".json"));
} catch {
  // no country files
}
for (const file of marketFiles) {
  const problems = [];
  checkMarket(en, JSON.parse(readFileSync(join(marketDir, file), "utf8")), "", problems);
  if (problems.length) {
    failed = true;
    console.log(`✗ markets/${file}\n  ` + problems.join("\n  "));
  } else console.log(`✓ markets/${file}`);
}
process.exit(failed ? 1 : 0);
