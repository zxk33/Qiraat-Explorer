import { NextRequest, NextResponse } from "next/server";
import { loadTranslationVersesForChapter } from "@/lib/server-quran-data";
import { nextResponseFromQuranException } from "@/lib/quran-route-error";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ chapter: string; ayah: string }> }
) {
  try {
    const { chapter, ayah } = await context.params;
    const chapterNum = Number(chapter);
    const ayahNum = Number(ayah);

    if (
      !Number.isInteger(chapterNum) ||
      chapterNum < 1 ||
      chapterNum > 114 ||
      !Number.isInteger(ayahNum) ||
      ayahNum < 1
    ) {
      return NextResponse.json(
        { ok: false, error: "Invalid chapter/ayah" },
        { status: 400 }
      );
    }

    const verses = await loadTranslationVersesForChapter(String(chapterNum));
    const match = verses.find((v) => v.verseNumber === ayahNum);
    if (!match) {
      return NextResponse.json(
        { ok: false, error: "Verse not found" },
        { status: 404 }
      );
    }

    const translation =
      match.translations?.find((t) => t.resourceId === 131)?.text ??
      match.translations?.[0]?.text ??
      "";

    return NextResponse.json({
      ok: true,
      verse: {
        verseKey: match.verseKey,
        verseNumber: match.verseNumber,
        textUthmani: match.textUthmani ?? "",
        translation,
      },
    });
  } catch (error) {
    return nextResponseFromQuranException(
      error,
      "Failed to fetch verse",
      "Failed to fetch verse:"
    );
  }
}
