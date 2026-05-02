import { Language } from "@quranjs/api";
import { NextResponse } from "next/server";
import { getQuranClient } from "@/lib/quran-client";
import {
  fetchChaptersFromQuranCom,
  hasQuranFoundationCredentials,
} from "@/lib/quran-com-public";
import { nextResponseFromQuranException } from "@/lib/quran-route-error";

export async function GET() {
  try {
    try {
      const chapters = await fetchChaptersFromQuranCom();
      return NextResponse.json({ ok: true, chapters });
    } catch (primary) {
      if (!hasQuranFoundationCredentials()) {
        throw primary;
      }
      try {
        const client = getQuranClient();
        const chapters = await client.chapters.findAll({
          language: Language.ENGLISH,
        });
        return NextResponse.json({ ok: true, chapters });
      } catch {
        throw primary;
      }
    }
  } catch (error) {
    return nextResponseFromQuranException(
      error,
      "Failed to fetch chapters",
      "Failed to fetch chapters:"
    );
  }
}
