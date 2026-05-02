/**
 * Clean Arabic for on-screen display so fonts don’t insert HarfBuzz’s dotted-circle
 * placeholder (◌, U+25CC) or similar artifacts.
 *
 * 1. U+25CC / related geometric placeholders if present in the string.
 * 2. U+0640 (tatweel) immediately before U+0670 (superscript alif): many fonts don’t
 *    treat tatweel as a valid base, so the shaper inserts ◌; dropping the kashida lets
 *    ٰ attach to the preceding letter (e.g. مَـٰنِ → مَٰنِ in الرَّحْمَـٰنِ).
 */
/** Geometric “dotted circle” and bullseye placeholders (not Arabic letters). */
const PLACEHOLDER_GLYPHS = /[\u25CC\u25CD\u25CE\u2299]/g;

const BOM = /\uFEFF/g;

/** Tatweel(s) before superscript alif — fixes invalid cluster with KFGQPC / HarfBuzz. */
const TATWEEL_BEFORE_SUPERSCRIPT_ALIF = /\u0640+\u0670/gu;

export function sanitizeArabicDisplay(text: string): string {
  if (!text) return text;
  return text
    .replace(TATWEEL_BEFORE_SUPERSCRIPT_ALIF, "\u0670")
    .replace(PLACEHOLDER_GLYPHS, "")
    .replace(BOM, "")
    .trim();
}
