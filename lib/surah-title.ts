export function formatSurahTitleWithTransliteration({
  nameSimple,
  translatedName,
}: {
  nameSimple?: string | null;
  translatedName?: string | null;
}): string {
  const transliteration = nameSimple?.trim() ?? "";
  const meaning = translatedName?.trim() ?? "";

  if (meaning && transliteration && meaning !== transliteration) {
    return `${meaning} · ${transliteration}`;
  }

  return transliteration || meaning || "Surah";
}
