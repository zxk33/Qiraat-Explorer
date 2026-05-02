import { isValidQuranPage, type PageNumber } from "@quranjs/api";
import { NextRequest, NextResponse } from "next/server";
import { getQuranClient } from "@/lib/quran-client";
import {
  fetchVersesByPageFromQuranCom,
  hasQuranFoundationCredentials,
} from "@/lib/quran-com-public";
import { nextResponseFromQuranException } from "@/lib/quran-route-error";
import {
  buildMushafLinesAndTokensFromVerses,
  buildMushafLinesFromVerses,
} from "@/lib/mushaf-lines";
import type { VerseLike } from "@/lib/mushaf-lines";

/**
 * Mushaf layout tokens are loaded from the public Quran.com API first so the
 * reader works without Quran Foundation credentials and is not blocked by QF
 * outages. QF is optional fallback when the public API fails.
 */
async function loadVersesForMushafPage(pageNum: PageNumber): Promise<VerseLike[]> {
  const n = Number(pageNum);
  try {
    return await fetchVersesByPageFromQuranCom(n);
  } catch (primary) {
    if (!hasQuranFoundationCredentials()) {
      throw primary;
    }
    try {
      const client = getQuranClient();
      return (await client.verses.findByPage(pageNum, {
        words: true,
        perPage: 50,
        fields: {
          textUthmaniSimple: true,
          textImlaei: true,
          textIndopak: true,
          textUthmani: true,
        },
        wordFields: {
          verseKey: true,
          textImlaei: true,
          textIndopak: true,
          textUthmani: true,
        },
      })) as VerseLike[];
    } catch {
      throw primary;
    }
  }
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ page: string }> }
) {
  try {
    const { page } = await context.params;
    const pageNum = Number(page);
    if (!isValidQuranPage(pageNum)) {
      return NextResponse.json(
        { ok: false, error: "Invalid page (1–604)" },
        { status: 400 }
      );
    }

    const verses = await loadVersesForMushafPage(pageNum);

    const detail = request.nextUrl.searchParams.get("detail");
    if (detail === "tokens") {
      const { lines, lineTokens } = buildMushafLinesAndTokensFromVerses(verses);
      return NextResponse.json({
        ok: true,
        pageNumber: pageNum,
        lines,
        lineTokens,
      });
    }

    const lines = buildMushafLinesFromVerses(verses);

    return NextResponse.json({
      ok: true,
      pageNumber: pageNum,
      lines,
    });
  } catch (error) {
    return nextResponseFromQuranException(
      error,
      "Failed to fetch mushaf page",
      "Failed to fetch mushaf page:"
    );
  }
}
