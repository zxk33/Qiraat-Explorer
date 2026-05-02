import { isValidChapterId, Language } from "@quranjs/api";
import { NextRequest, NextResponse } from "next/server";
import { getQuranClient } from "@/lib/quran-client";
import {
  fetchChapterByIdFromQuranCom,
  hasQuranFoundationCredentials,
} from "@/lib/quran-com-public";
import { nextResponseFromQuranException } from "@/lib/quran-route-error";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    if (!isValidChapterId(id)) {
      return NextResponse.json(
        { ok: false, error: "Invalid chapter id" },
        { status: 400 }
      );
    }

    try {
      const chapter = await fetchChapterByIdFromQuranCom(id);
      return NextResponse.json({ ok: true, chapter });
    } catch (primary) {
      if (!hasQuranFoundationCredentials()) {
        throw primary;
      }
      try {
        const client = getQuranClient();
        const chapter = await client.chapters.findById(id, {
          language: Language.ENGLISH,
        });
        return NextResponse.json({ ok: true, chapter });
      } catch {
        throw primary;
      }
    }
  } catch (error) {
    return nextResponseFromQuranException(
      error,
      "Failed to fetch chapter",
      "Failed to fetch chapter:"
    );
  }
}
