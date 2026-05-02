#!/usr/bin/env node
/**
 * Merge JSON objects keyed by Quran word id `surah:ayah:position` into:
 * `data/khalaf-an-hamzah-overrides.json`.
 *
 * There is no public machine-readable replica of every colour mark from the printed Khalaf
 * mushaf; build patch files incrementally while comparing to your authorised facsimile, then run:
 *
 *   npm run khalaf:merge -- path/to/my-batch.json
 *
 * Categories must be one of: diff_hafs | imalah | sakt | ishmam | idgham_saghir
 *
 * Flags:
 *   --replace    Start from an empty object (full replace via patch payload only — use cautiously).
 */

import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const TARGET = path.join(ROOT, "data/khalaf-an-hamzah-overrides.json");

const KEY_RE = /^\d+:\d+:\d+$/;
const CATEGORIES = new Set([
  "diff_hafs",
  "imalah",
  "sakt",
  "ishmam",
  "idgham_saghir",
]);

function cmpKey(a, b) {
  const pa = a.split(":").map(Number);
  const pb = b.split(":").map(Number);
  for (let i = 0; i < 3; i++) {
    if (pa[i] !== pb[i]) return pa[i] - pb[i];
  }
  return 0;
}

function main() {
  const replace = process.argv.includes("--replace");
  const args = process.argv.slice(2).filter((a) => a !== "--replace");
  const file = args[0];

  if (!file) {
    console.error(
      "Usage: npm run khalaf:merge -- <patch.json> [--replace]"
    );
    process.exit(1);
  }

  const baseRaw = replace
    ? "{}"
    : readFileSync(TARGET, "utf8");
  /** @type {Record<string, unknown>} */
  const base = JSON.parse(baseRaw || "{}");

  /** @type {Record<string, unknown>} */
  const patch = JSON.parse(readFileSync(path.resolve(file), "utf8"));

  for (const [k, v] of Object.entries(patch)) {
    if (!KEY_RE.test(k)) {
      throw new Error(
        `Invalid word key "${k}" (expected surah:ayah:position digit triple)`
      );
    }
    if (v === null || typeof v !== "object" || Array.isArray(v)) {
      throw new Error(`Entry "${k}" must be a JSON object`);
    }
    const cat = /** @type {{ category?: unknown }} */ (v).category;
    if (typeof cat !== "string" || !CATEGORIES.has(cat)) {
      throw new Error(
        `Entry "${k}" needs category ∈ ${[...CATEGORIES].join(", ")}`
      );
    }
    base[k] = v;
  }

  const sortedKeys = Object.keys(base).sort(cmpKey);
  const sorted = {};
  for (const k of sortedKeys) {
    sorted[k] = base[k];
  }

  writeFileSync(TARGET, JSON.stringify(sorted, null, 2) + "\n", "utf8");
  console.error(
    `Wrote ${sortedKeys.length} total keys (${Object.keys(patch).length} from patch) → ${path.relative(
      ROOT,
      TARGET
    )}`
  );
}

main();
