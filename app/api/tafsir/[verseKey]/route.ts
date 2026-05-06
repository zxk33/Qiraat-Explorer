import { isValidVerseKey } from "@quranjs/api";
import { NextRequest, NextResponse } from "next/server";
import { fetchTafsirByAyah } from "@/lib/qf-content-api";
import { tafsirSummaryExcerpt } from "@/lib/tafsir-excerpt";
import { getTafsirResourceId } from "@/lib/tafsir-resource";
import { publicErrorFromQuranException } from "@/lib/quran-route-error";

async function fetchPublicQuranComTafsirByAyah(
  verseKey: string,
  resourceId: number
): Promise<{
  text: string;
  verse_key?: string;
  resource_name?: string;
  language_name?: string;
} | null> {
  const url = `https://api.quran.com/api/v4/tafsirs/${resourceId}/by_ayah/${encodeURIComponent(
    verseKey
  )}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) return null;
  const data = (await res.json()) as {
    tafsir?: {
      text?: string;
      verse_key?: string;
      resource_name?: string;
      language_name?: string;
    };
  };
  const row = data.tafsir;
  if (!row?.text?.trim()) return null;
  return {
    text: row.text,
    verse_key: row.verse_key ?? verseKey,
    resource_name: row.resource_name,
    language_name: row.language_name,
  };
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ verseKey: string }> }
) {
  try {
    const { verseKey: raw } = await context.params;
    const verseKey = decodeURIComponent(raw);

    if (!isValidVerseKey(verseKey)) {
      return NextResponse.json(
        { ok: false, error: "Invalid verse key (expected e.g. 2:255)" },
        { status: 400 }
      );
    }

    const preview =
      request.nextUrl.searchParams.get("preview") === "1" ||
      request.nextUrl.searchParams.get("preview") === "true";

    const resourceId = getTafsirResourceId();
    let row: Awaited<ReturnType<typeof fetchTafsirByAyah>> = null;
    try {
      row = await fetchTafsirByAyah(verseKey, resourceId);
    } catch (primaryError) {
      // Fallback to public Quran.com tafsir if authenticated Content API fails.
      console.warn("QF tafsir fetch failed; trying public Quran.com fallback", primaryError);
      row = await fetchPublicQuranComTafsirByAyah(verseKey, resourceId);
    }

    if (!row) {
      return NextResponse.json({ ok: true, tafsir: null });
    }

    const excerpt = tafsirSummaryExcerpt(row.text);

    if (preview) {
      return NextResponse.json({
        ok: true,
        tafsir: {
          excerpt,
          verse_key: row.verse_key ?? verseKey,
          resource_name: row.resource_name,
          language_name: row.language_name,
        },
      });
    }

    return NextResponse.json({
      ok: true,
      tafsir: {
        text: row.text,
        excerpt,
        verse_key: row.verse_key ?? verseKey,
        resource_name: row.resource_name,
        language_name: row.language_name,
      },
    });
  } catch (error: unknown) {
    console.error("Tafsir route error:", error);
    const message = publicErrorFromQuranException(error, "Failed to fetch tafsir");
    const status = /Could not connect|Missing QF|Token request failed/i.test(
      message
    )
      ? 503
      : 500;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}
