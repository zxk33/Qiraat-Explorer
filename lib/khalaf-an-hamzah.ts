/**
 * Per-word Khalaf ʿan Ḥamzah (Shātibiyyah) embellishments for the native mushaf overlay.
 *
 * Keys are Quran.com / Quran Foundation-style `surah:ayah:wordPosition` strings.
 *
 * Full-Qurʾān coverage is intentional **human-in-the-loop** work: editions colour specific
 * letters or syllables exactly like printed “colour mushafs”; that detail is **not** available
 * as a single authoritative open API. Populate `data/khalaf-an-hamzah-overrides.json`
 * progressively as you align each verse with your reference mushaf PDF (or authorised digital
 * facsimile). To merge audited batches safely, run `npm run khalaf:merge -- <patch.json>`.
 */

import overrides from "@/data/khalaf-an-hamzah-overrides.json";

export type KhalafCategory =
  | "diff_hafs"
  | "imalah"
  | "sakt"
  | "ishmam"
  | "idgham_saghir";

export type KhalafWordOverride = {
  category: KhalafCategory;
  /** When set, shown instead of the default mushaf word (Khalaf rasm). */
  khalafText?: string;
  /**
   * Optional inline Arabic markup for partial-word colouring.
   * Trusted local data only (from `data/khalaf-an-hamzah-overrides.json`).
   */
  khalafHtml?: string;
};

const map = overrides as Record<string, KhalafWordOverride>;

export function getKhalafWordOverride(wordKey: string): KhalafWordOverride | null {
  const o = map[wordKey];
  if (!o?.category) return null;
  return o;
}

export function khalafCategoryClass(category: KhalafCategory): string {
  switch (category) {
    case "diff_hafs":
      return "khalaf-mark-diff";
    case "imalah":
      return "khalaf-mark-imalah";
    case "sakt":
      return "khalaf-mark-sakt";
    case "ishmam":
      return "khalaf-mark-ishmam";
    case "idgham_saghir":
      return "khalaf-mark-idgham";
    default:
      return "";
  }
}
