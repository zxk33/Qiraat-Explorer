import { isValidChapterId } from "@quranjs/api";
import { NextRequest, NextResponse } from "next/server";
import { getQuranClient } from "@/lib/quran-client";
import { nextResponseFromQuranException } from "@/lib/quran-route-error";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const client = getQuranClient();

    if (!isValidChapterId(id)) {
      return NextResponse.json(
        { ok: false, error: "Invalid chapter id" },
        { status: 400 }
      );
    }

    const verses = await client.verses.findByChapter(id, {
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

    return NextResponse.json({
      ok: true,
      verses,
    });
  } catch (error) {
    return nextResponseFromQuranException(
      error,
      "Failed to fetch translations",
      "Failed to fetch translations:"
    );
  }
}
