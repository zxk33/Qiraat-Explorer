/**
 * Load Quran data directly on the server (no fetch() to the same app origin).
 * Calling localhost:3000 from SSR breaks when the dev server uses another port
 * or when Host headers are missing → ERR_CONNECTION_REFUSED.
 */

import { isValidChapterId } from "@quranjs/api";
import { Language } from "@quranjs/api";
import { getQuranClient } from "@/lib/quran-client";
import {
  fetchChapterByIdFromQuranCom,
  fetchChaptersFromQuranCom,
  hasQuranFoundationCredentials,
  type ChapterPayload,
} from "@/lib/quran-com-public";

export type TranslationVerseRow = {
  id: number;
  verseNumber: number;
  verseKey: string;
  textUthmaniSimple?: string;
  textImlaei?: string;
  textIndopak?: string;
  textUthmani?: string;
  translations?: { text: string; resourceId?: number }[];
};

function mapQfChapterToPayload(ch: {
  id: number;
  nameSimple: string;
  nameArabic: string;
  pages: number[];
  translatedName: { name: string; languageName: string };
}): ChapterPayload {
  return {
    id: ch.id,
    nameSimple: ch.nameSimple,
    nameArabic: ch.nameArabic,
    pages: ch.pages,
    translatedName: {
      name: ch.translatedName.name,
      languageName: ch.translatedName.languageName,
    },
    revelationPlace: undefined,
    versesCount: undefined,
  };
}

function timeoutSignal(ms = 8_000): AbortSignal | undefined {
  if (typeof AbortSignal === "undefined" || !AbortSignal.timeout) {
    return undefined;
  }
  return AbortSignal.timeout(ms);
}

export async function loadChaptersList(): Promise<ChapterPayload[]> {
  try {
    return await fetchChaptersFromQuranCom();
  } catch (primary) {
    if (!hasQuranFoundationCredentials()) {
      throw primary;
    }
    try {
      const client = getQuranClient();
      const chapters = await client.chapters.findAll({
        language: Language.ENGLISH,
      });
      return chapters.map((ch) => mapQfChapterToPayload(ch));
    } catch {
      throw primary;
    }
  }
}

export async function loadChapterById(id: string): Promise<ChapterPayload> {
  try {
    return await fetchChapterByIdFromQuranCom(id);
  } catch (primary) {
    if (!hasQuranFoundationCredentials() || !isValidChapterId(id)) {
      throw primary;
    }
    try {
      const client = getQuranClient();
      const ch = await client.chapters.findById(id, {
        language: Language.ENGLISH,
      });
      return mapQfChapterToPayload(ch);
    } catch {
      throw primary;
    }
  }
}

async function loadTranslationVersesFromPublicApis(
  chapterId: string
): Promise<TranslationVerseRow[]> {
  const id = Number(chapterId);
  const perPage = 50;
  const arVerses: Array<{
    id: number;
    verse_number: number;
    verse_key: string;
    text_uthmani?: string;
  }> = [];

  for (let page = 1; ; page += 1) {
    const arRes = await fetch(
      `https://api.quran.com/api/v4/verses/by_chapter/${id}?words=false&fields=text_uthmani&per_page=${perPage}&page=${page}`,
      { cache: "no-store", signal: timeoutSignal() }
    );
    if (!arRes.ok) {
      throw new Error(`Quran.com verses by chapter: ${arRes.status}`);
    }
    const ar = (await arRes.json()) as {
      verses?: Array<{
        id: number;
        verse_number: number;
        verse_key: string;
        text_uthmani?: string;
      }>;
      pagination?: {
        current_page?: number;
        total_pages?: number;
        next_page?: number | null;
      };
    };
    const chunk = ar.verses ?? [];
    if (chunk.length === 0) break;
    arVerses.push(...chunk);

    const next = ar.pagination?.next_page;
    if (next == null) break;
  }

  const enRes = await fetch(
    `https://api.alquran.cloud/v1/surah/${id}/en.sahih`,
    { cache: "no-store", signal: timeoutSignal() }
  );
  let ayahs: Array<{ numberInSurah: number; text: string }> = [];
  if (enRes.ok) {
    const en = (await enRes.json()) as {
      data?: { ayahs?: Array<{ numberInSurah: number; text: string }> };
    };
    ayahs = en.data?.ayahs ?? [];
  }
  return arVerses.map((v) => {
    const tr = ayahs.find((a) => a.numberInSurah === v.verse_number);
    const plain = tr
      ? tr.text.replace(/<[^>]*>/g, "").trim()
      : "";
    return {
      id: v.id,
      verseNumber: v.verse_number,
      verseKey: v.verse_key,
      textUthmani: v.text_uthmani,
      translations: plain
        ? [{ text: plain, resourceId: 131 }]
        : [],
    };
  });
}

export async function loadTranslationVersesForChapter(
  chapterId: string
): Promise<TranslationVerseRow[]> {
  if (!isValidChapterId(chapterId)) {
    return [];
  }
  if (hasQuranFoundationCredentials()) {
    try {
      const client = getQuranClient();
      const verses = await client.verses.findByChapter(chapterId, {
        translations: [131, 20],
        words: false,
        perPage: 300,
        fields: {
          textUthmaniSimple: true,
          textImlaei: true,
          textIndopak: true,
          textUthmani: true,
        },
      });
      return verses as TranslationVerseRow[];
    } catch {
      /* use public APIs */
    }
  }
  return loadTranslationVersesFromPublicApis(chapterId);
}
