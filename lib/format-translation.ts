/**
 * Translation strings from the API often include HTML footnotes, e.g.
 * <sup foot_note=227140>1</sup>. Strip those and any other tags for plain text.
 */
export function formatTranslationText(raw: string): string {
  if (!raw) return "";

  let s = raw
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&nbsp;/gi, " ");

  s = s
    .replace(/<sup\b[^>]*>[\s\S]*?<\/sup>/gi, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\bfoot_note\s*=\s*\d+\b/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();

  return s;
}
