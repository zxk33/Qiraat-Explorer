import { sanitizeArabicDisplay } from "@/lib/sanitize-arabic-display";
import { MUSHAF_WORD_GAP, type MushafLineToken } from "@/lib/mushaf-lines";

export function parseChapterFromWordKey(wordKey: string): number | null {
  const i = wordKey.indexOf(":");
  if (i <= 0) return null;
  const ch = parseInt(wordKey.slice(0, i), 10);
  return Number.isFinite(ch) ? ch : null;
}

export type ChapterFilteredMushafPage = {
  lines: string[];
  lineTokens: MushafLineToken[][];
  /** Page included verses from a surah after the selected one (trimmed away). */
  hadFollowingSurahOnSamePage: boolean;
};

/**
 * Keep only words belonging to `chapterId`, then trim leading/trailing empty lines
 * so the block ends where the surah ends on this physical page.
 */
export function filterMushafPageToChapter(
  lines: string[],
  lineTokens: MushafLineToken[][] | undefined,
  chapterId: number
): ChapterFilteredMushafPage {
  const tokensByLine =
    lineTokens ??
    lines.map(() => [] as MushafLineToken[]);

  let maxChapterOnPage = 0;
  for (let L = 0; L < 15; L++) {
    for (const t of tokensByLine[L] ?? []) {
      const c = parseChapterFromWordKey(t.wordKey);
      if (c != null) maxChapterOnPage = Math.max(maxChapterOnPage, c);
    }
  }

  const hadFollowingSurahOnSamePage = maxChapterOnPage > chapterId;

  const newLines: string[] = [];
  const newTokens: MushafLineToken[][] = [];

  function lineHasMushafContent(
    toks: MushafLineToken[],
    lineStr: string
  ): boolean {
    if (lineStr.trim().length > 0) return true;
    return toks.some(
      (t) =>
        (t.text?.trim().length ?? 0) > 0 || t.ayahEndVerseNumber != null
    );
  }

  for (let L = 0; L < 15; L++) {
    const toks = tokensByLine[L] ?? [];
    const filtered = toks.filter(
      (t) => parseChapterFromWordKey(t.wordKey) === chapterId
    );
    newTokens.push(filtered);
    const textJoined = sanitizeArabicDisplay(
      filtered
        .map((x) => x.text)
        .filter((t) => t.length > 0)
        .join(MUSHAF_WORD_GAP)
    );
    newLines.push(textJoined);
  }

  let first = -1;
  let last = -1;
  for (let i = 0; i < 15; i++) {
    if (lineHasMushafContent(newTokens[i] ?? [], newLines[i] ?? "")) {
      first = i;
      break;
    }
  }
  for (let i = 14; i >= 0; i--) {
    if (lineHasMushafContent(newTokens[i] ?? [], newLines[i] ?? "")) {
      last = i;
      break;
    }
  }

  if (first < 0 || last < 0) {
    return {
      lines: [],
      lineTokens: [],
      hadFollowingSurahOnSamePage,
    };
  }

  return {
    lines: newLines.slice(first, last + 1),
    lineTokens: newTokens.slice(first, last + 1),
    hadFollowingSurahOnSamePage,
  };
}

/** Decorative basmallah: omit Al-Fātiḥah (verse 1 is the basmallah) and At-Tawbah (no basmallah). */
export function showDecorativeMushafBismillah(chapterId: number): boolean {
  if (chapterId === 1 || chapterId === 9) return false;
  return chapterId >= 2 && chapterId <= 114;
}
