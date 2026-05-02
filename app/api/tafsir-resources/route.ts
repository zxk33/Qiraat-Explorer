import { Language } from "@quranjs/api";
import { NextResponse } from "next/server";
import { getQuranClient } from "@/lib/quran-client";
import { nextResponseFromQuranException } from "@/lib/quran-route-error";

export async function GET() {
  try {
    const client = getQuranClient();
    const tafsirs = await client.resources.findAllTafsirs({
      language: Language.ENGLISH,
    });
    return NextResponse.json({ ok: true, tafsirs });
  } catch (error) {
    return nextResponseFromQuranException(
      error,
      "Failed to load tafsir resources",
      "Tafsir resources route error:"
    );
  }
}
