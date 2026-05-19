/**
 * Public Quran.com REST API (no API key) — used when Quran Foundation
 * credentials are missing or the QF client request fails.
 */

import type { VerseLike } from "@/lib/mushaf-lines";

type QuranComWord = {
  position: number;
  line_number: number;
  char_type_name: string;
  code_v2?: string;
  page_number?: number;
  text?: string;
  text_qpc_hafs?: string;
  text_uthmani?: string;
  text_indopak?: string;
  text_imlaei?: string;
  verse_key?: string;
};

type QuranComVerse = {
  verse_key: string;
  verse_number: number;
  page_number?: number;
  words?: QuranComWord[];
};

export type QcfMushafLineToken = {
  text: string;
  font: "qcf" | "uthmanic";
  key: string;
  pageNumber: number;
};

export type QcfMushafLine = {
  lineNumber: number;
  tokens: QcfMushafLineToken[];
};

function mapQuranComVerseToVerseLike(v: QuranComVerse): VerseLike {
  return {
    verseKey: v.verse_key,
    verseNumber: v.verse_number,
    words: (v.words ?? []).map((w) => ({
      lineNumber: w.line_number,
      position: w.position,
      verseKey: w.verse_key ?? v.verse_key,
      charTypeName: w.char_type_name,
      textUthmani: (w.text_uthmani ?? w.text ?? "").trim(),
      textIndopak: (w.text_indopak ?? "").trim(),
      textImlaei: (w.text_imlaei ?? "").trim(),
    })),
  };
}

export function hasQuranFoundationCredentials(): boolean {
  return Boolean(
    process.env.QF_CLIENT_ID?.trim() && process.env.QF_CLIENT_SECRET?.trim()
  );
}

export async function fetchVersesByPageFromQuranCom(
  pageNum: number
): Promise<VerseLike[]> {
  const wordFields =
    "text_uthmani,text_indopak,text_imlaei,verse_key,position,line_number,char_type_name";
  const url = `https://api.quran.com/api/v4/verses/by_page/${pageNum}?words=true&per_page=50&word_fields=${wordFields}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Quran.com by_page ${pageNum}: HTTP ${res.status}`);
  }
  const data = (await res.json()) as { verses?: QuranComVerse[] };
  const verses = data.verses ?? [];
  return verses.map(mapQuranComVerseToVerseLike);
}

/**
 * All verses that appear on a Madīnah mushaf page (follows API pagination).
 * Cached 24h for Khalaf HTML rendering.
 */
export async function fetchAllVersesByPageFromQuranCom(
  pageNum: number
): Promise<VerseLike[]> {
  const wordFields =
    "text_uthmani,text_indopak,text_imlaei,verse_key,position,line_number,char_type_name";
  const acc: QuranComVerse[] = [];
  let current = 1;

  for (;;) {
    const url = new URL(`https://api.quran.com/api/v4/verses/by_page/${pageNum}`);
    url.searchParams.set("words", "true");
    url.searchParams.set("per_page", "50");
    url.searchParams.set("page", String(current));
    url.searchParams.set("word_fields", wordFields);

    const res = await fetch(url.href, { next: { revalidate: 86400 } });
    if (!res.ok) {
      throw new Error(`Quran.com by_page ${pageNum}: HTTP ${res.status}`);
    }

    const data = (await res.json()) as {
      verses?: QuranComVerse[];
      pagination?: {
        next_page?: number | null;
        current_page?: number;
        total_pages?: number;
      };
    };

    acc.push(...(data.verses ?? []));
    const p = data.pagination;
    const total = p?.total_pages ?? 1;
    const next = p?.next_page ?? null;

    if (next != null && (p?.current_page ?? 1) < total) {
      current = next;
    } else {
      break;
    }
  }

  return acc.map(mapQuranComVerseToVerseLike);
}

export async function fetchQcfV2MushafPageFromQuranCom(
  pageNum: number
): Promise<QcfMushafLine[]> {
  const wordFields =
    "code_v2,text_qpc_hafs,verse_key,position,line_number,char_type_name,page_number";
  const verses: QuranComVerse[] = [];
  let current = 1;

  for (;;) {
    const url = new URL(`https://api.quran.com/api/v4/verses/by_page/${pageNum}`);
    url.searchParams.set("words", "true");
    url.searchParams.set("per_page", "50");
    url.searchParams.set("page", String(current));
    url.searchParams.set("word_fields", wordFields);
    url.searchParams.set("mushaf", "1");

    const res = await fetch(url.href, { next: { revalidate: 86400 } });
    if (!res.ok) {
      throw new Error(`Quran.com QCF V2 page ${pageNum}: HTTP ${res.status}`);
    }

    const data = (await res.json()) as {
      verses?: QuranComVerse[];
      pagination?: {
        next_page?: number | null;
        current_page?: number;
        total_pages?: number;
      };
    };

    verses.push(...(data.verses ?? []));
    const p = data.pagination;
    const total = p?.total_pages ?? 1;
    const next = p?.next_page ?? null;

    if (next != null && (p?.current_page ?? 1) < total) {
      current = next;
    } else {
      break;
    }
  }

  const byLine = new Map<number, QcfMushafLineToken[]>();

  for (const verse of verses) {
    for (const word of verse.words ?? []) {
      const line = word.line_number;
      if (!Number.isFinite(line)) continue;
      const rawType = word.char_type_name.toLowerCase();
      const isEnd = rawType === "end";
      const tokenPage = word.page_number ?? verse.page_number ?? pageNum;
      const text = isEnd
        ? (word.text_qpc_hafs ?? word.text ?? "").trim()
        : (word.code_v2 ?? word.text ?? "").trim();
      if (!text) continue;
      const arr = byLine.get(line) ?? [];
      arr.push({
        text,
        font: isEnd ? "uthmanic" : "qcf",
        key: `${verse.verse_key}:${word.position}:${rawType}:${tokenPage}`,
        pageNumber: tokenPage,
      });
      byLine.set(line, arr);
    }
  }

  return Array.from({ length: 15 }, (_, index) => {
    const lineNumber = index + 1;
    return {
      lineNumber,
      tokens: byLine.get(lineNumber) ?? [],
    };
  });
}

export type ChapterPayload = {
  id: number;
  nameSimple: string;
  nameArabic: string;
  pages: number[];
  translatedName?: { name: string; languageName?: string };
  revelationPlace?: string;
  versesCount?: number;
};

function mapChapter(raw: Record<string, unknown>): ChapterPayload {
  const tr = raw.translated_name as
    | { name?: string; language_name?: string }
    | undefined;
  const versesRaw = raw.verses_count;
  return {
    id: raw.id as number,
    nameSimple: String(raw.name_simple ?? ""),
    nameArabic: String(raw.name_arabic ?? ""),
    pages: Array.isArray(raw.pages) ? (raw.pages as number[]) : [],
    translatedName: tr
      ? {
          name: tr.name ?? "",
          languageName: tr.language_name,
        }
      : undefined,
    revelationPlace:
      typeof raw.revelation_place === "string"
        ? raw.revelation_place
        : undefined,
    versesCount:
      typeof versesRaw === "number"
        ? versesRaw
        : typeof versesRaw === "string"
          ? Number(versesRaw) || undefined
          : undefined,
  };
}

export async function fetchChaptersFromQuranCom(): Promise<ChapterPayload[]> {
  const url = "https://api.quran.com/api/v4/chapters?language=en";
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Quran.com chapters: HTTP ${res.status}`);
  }
  const data = (await res.json()) as { chapters?: Record<string, unknown>[] };
  return (data.chapters ?? []).map(mapChapter);
}

/** Chapters metadata for mushaf UX (surah picker, bounds). ISR 24h. */
export async function fetchChaptersFromQuranComCached(): Promise<
  ChapterPayload[]
> {
  const url = "https://api.quran.com/api/v4/chapters?language=en";
  const res = await fetch(url, { next: { revalidate: 86400 } });
  if (!res.ok) {
    throw new Error(`Quran.com chapters (cached): HTTP ${res.status}`);
  }
  const data = (await res.json()) as { chapters?: Record<string, unknown>[] };
  return (data.chapters ?? []).map(mapChapter);
}

export async function fetchChapterByIdFromQuranCom(
  id: string
): Promise<ChapterPayload> {
  const url = `https://api.quran.com/api/v4/chapters/${id}?language=en`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Quran.com chapter ${id}: HTTP ${res.status}`);
  }
  const data = (await res.json()) as { chapter?: Record<string, unknown> };
  const ch = data.chapter;
  if (!ch) {
    throw new Error(`Quran.com chapter ${id}: empty`);
  }
  return mapChapter(ch);
}
