import { sanitizeArabicDisplay } from "@/lib/sanitize-arabic-display";

/** Normal space between words — works with `text-align: justify` on the line. */
export const MUSHAF_WORD_GAP = " ";

type WordLike = {
  lineNumber?: number;
  position: number;
  verseKey?: string;
  /** Quran Foundation: `word` vs `end` (āyah marker), etc. */
  charTypeName?: string;
  text?: string;
  textUthmani?: string;
  textUthmaniSimple?: string;
  textIndopak?: string;
  textImlaei?: string;
};

export type VerseLike = {
  verseKey?: string;
  verseNumber?: number;
  words?: WordLike[];
};

export type MushafLineToken = {
  text: string;
  /** Stable id: `verseKey:wordPosition` (Quran Foundation words). */
  wordKey: string;
  /** When set, render mushaf-style āyah-end medallion (green rings). */
  ayahEndVerseNumber?: number;
};

function isAyahEndWord(w: WordLike): boolean {
  const t = w.charTypeName;
  if (t == null) return false;
  return String(t).toLowerCase() === "end";
}

function verseNumberFromKey(verseKey: string): number | null {
  const i = verseKey.indexOf(":");
  if (i < 0) return null;
  const n = parseInt(verseKey.slice(i + 1), 10);
  return Number.isFinite(n) ? n : null;
}

/**
 * Prefer full Uthmani (harakat) for mushaf lines, then Imlāʾī / Indopak, then fallbacks.
 */
function wordDisplayText(w: WordLike): string {
  const uth = sanitizeArabicDisplay((w.textUthmani ?? "").trim());
  if (uth) return uth;
  const iml = sanitizeArabicDisplay((w.textImlaei ?? "").trim());
  if (iml) return iml;
  const indo = sanitizeArabicDisplay((w.textIndopak ?? "").trim());
  if (indo) return indo;
  const simple = sanitizeArabicDisplay((w.textUthmaniSimple ?? "").trim());
  if (simple) return simple;
  const t = (w.text ?? "").trim();
  if (!t) return "";
  if (/[\u0600-\u06FF]/.test(t)) return sanitizeArabicDisplay(t);
  if (/[\u0660-\u0669\u06F0-\u06F9]/.test(t)) return sanitizeArabicDisplay(t);
  return "";
}

/**
 * Line strings plus per-line word tokens (for qirāʾah-specific markup).
 * Use `findByPage(..., { words: true, wordFields: { verseKey, textImlaei, ... } })`.
 */
export function buildMushafLinesAndTokensFromVerses(verses: VerseLike[]): {
  lines: string[];
  lineTokens: MushafLineToken[][];
} {
  type Piece = {
    line: number;
    seq: number;
    text: string;
    wordKey: string;
    ayahEndVerseNumber?: number;
  };
  const pieces: Piece[] = [];
  let seq = 0;

  for (const verse of verses) {
    const verseKey = verse.verseKey ?? "";
    const vNum =
      verse.verseNumber ?? verseNumberFromKey(verseKey) ?? undefined;
    for (const w of verse.words ?? []) {
      if (w.lineNumber == null) continue;
      const wk = w.verseKey ?? verseKey;
      if (isAyahEndWord(w) && vNum != null) {
        const wordKey = `${wk}:${w.position}:ayah-end`;
        pieces.push({
          line: w.lineNumber,
          seq: seq++,
          text: "",
          wordKey,
          ayahEndVerseNumber: vNum,
        });
        continue;
      }
      const text = wordDisplayText(w);
      if (!text) continue;
      const wordKey = `${wk}:${w.position}`;
      pieces.push({ line: w.lineNumber, seq: seq++, text, wordKey });
    }
  }

  let maxSeq = pieces.reduce((m, p) => Math.max(m, p.seq), -1);
  for (const verse of verses) {
    const verseKey = verse.verseKey ?? "";
    if (!verseKey) continue;
    const vNum =
      verse.verseNumber ?? verseNumberFromKey(verseKey) ?? undefined;
    if (vNum == null) continue;
    const prefix = `${verseKey}:`;
    const hasEndMarker = pieces.some(
      (p) =>
        p.ayahEndVerseNumber != null && p.wordKey.startsWith(prefix)
    );
    const wordPieces = pieces.filter(
      (p) =>
        p.wordKey.startsWith(prefix) &&
        p.ayahEndVerseNumber == null &&
        p.text.length > 0
    );
    if (wordPieces.length === 0 || hasEndMarker) continue;
    const last = wordPieces.reduce((a, b) => (a.seq > b.seq ? a : b));
    maxSeq += 1;
    pieces.push({
      line: last.line,
      seq: maxSeq,
      text: "",
      wordKey: `${verseKey}:synthetic-ayah-end`,
      ayahEndVerseNumber: vNum,
    });
  }

  const byLine = new Map<number, Piece[]>();
  for (const p of pieces) {
    const arr = byLine.get(p.line) ?? [];
    arr.push(p);
    byLine.set(p.line, arr);
  }

  const lines: string[] = [];
  const lineTokens: MushafLineToken[][] = [];
  for (let L = 1; L <= 15; L++) {
    const arr = byLine.get(L);
    if (!arr?.length) {
      lines.push("");
      lineTokens.push([]);
      continue;
    }
    arr.sort((a, b) => a.seq - b.seq);
    lineTokens.push(
      arr.map((x) => ({
        text: x.text,
        wordKey: x.wordKey,
        ayahEndVerseNumber: x.ayahEndVerseNumber,
      }))
    );
    const textOnly = arr
      .map((x) => x.text)
      .filter((t) => t.length > 0)
      .join(MUSHAF_WORD_GAP);
    lines.push(sanitizeArabicDisplay(textOnly));
  }
  return { lines, lineTokens };
}

export function buildMushafLinesFromVerses(verses: VerseLike[]): string[] {
  return buildMushafLinesAndTokensFromVerses(verses).lines;
}
