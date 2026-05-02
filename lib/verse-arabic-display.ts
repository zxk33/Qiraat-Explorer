import { sanitizeArabicDisplay } from "@/lib/sanitize-arabic-display";

export type VerseArabicFields = {
  textUthmaniSimple?: string | null;
  textImlaei?: string | null;
  textIndopak?: string | null;
  textUthmani?: string | null;
};

function pick(s: string | null | undefined): string | undefined {
  const t = s?.trim();
  return t ? t : undefined;
}

/**
 * Verse-level Arabic for UI: prefer full `textUthmani` (harakat / tajwīd marks),
 * then Imlāʾī / Indopak, then simple Uthmani.
 */
export function verseArabicForDisplay(v: VerseArabicFields): string {
  const raw =
    pick(v.textUthmani) ??
    pick(v.textImlaei) ??
    pick(v.textIndopak) ??
    pick(v.textUthmaniSimple) ??
    "";
  return sanitizeArabicDisplay(raw);
}
