import { NextRequest, NextResponse } from "next/server";

const CDN_BASE = "https://audio.qurancdn.com/";
const DEFAULT_WORD_RECITER_ID = 7;

type QuranWord = {
  id?: number;
  position?: number;
  text_uthmani?: string;
  audio_url?: string;
  char_type_name?: string;
};

type QuranVerseByKey = {
  verse?: {
    words?: QuranWord[];
  };
};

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

    const verseKey = `${chapterNum}:${ayahNum}`;
    const apiUrl = `https://api.quran.com/api/v4/verses/by_key/${encodeURIComponent(
      verseKey
    )}?words=true&word_fields=text_uthmani,audio_url,char_type_name,position&audio=${DEFAULT_WORD_RECITER_ID}`;
    const res = await fetch(apiUrl, { cache: "no-store" });
    if (!res.ok) {
      return NextResponse.json(
        { ok: false, error: `Failed to fetch word audio (HTTP ${res.status})` },
        { status: 502 }
      );
    }
    const json = (await res.json()) as QuranVerseByKey;
    const words = (json.verse?.words ?? [])
      .filter((w) => (w.text_uthmani ?? "").trim().length > 0)
      .map((w, idx) => {
        const rel = (w.audio_url ?? "").trim();
        const pos = w.position ?? idx + 1;
        const fallbackRel = `wbw/${String(chapterNum).padStart(3, "0")}_${String(
          ayahNum
        ).padStart(3, "0")}_${String(pos).padStart(3, "0")}.mp3`;
        const audioUrl = rel
          ? rel.startsWith("http")
            ? rel
            : `${CDN_BASE}${rel.replace(/^\//, "")}`
          : `${CDN_BASE}${fallbackRel}`;
        const charType = (w.char_type_name ?? "word").trim();
        return {
          id: w.id ?? idx + 1,
          position: pos,
          text: (w.text_uthmani ?? "").trim(),
          charType,
          clickable: charType === "word",
          audioUrl,
        };
      });

    return NextResponse.json({ ok: true, verseKey, words });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : "Failed to fetch word audio" },
      { status: 503 }
    );
  }
}
