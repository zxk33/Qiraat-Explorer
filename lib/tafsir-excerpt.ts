/** Strip HTML and normalise whitespace for a short plain-text preview. */
export function htmlToPlainText(html: string): string {
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, " ")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Short summary for inline ayah cards (~1–2 sentences, capped at maxChars).
 * Tries to end on a full sentence when possible.
 */
export function tafsirSummaryExcerpt(
  html: string,
  maxChars: number = 280
): string {
  const plain = htmlToPlainText(html);
  if (plain.length <= maxChars) return plain;

  const slice = plain.slice(0, maxChars);
  const sentenceEnd = Math.max(
    slice.lastIndexOf(". "),
    slice.lastIndexOf("? "),
    slice.lastIndexOf("! ")
  );
  const minKeep = Math.floor(maxChars * 0.45);
  if (sentenceEnd >= minKeep) {
    return plain.slice(0, sentenceEnd + 1).trim() + "…";
  }

  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace > minKeep ? lastSpace : maxChars;
  return plain.slice(0, cut).trim() + "…";
}
