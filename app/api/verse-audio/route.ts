import { NextResponse } from "next/server";
import {
  DEFAULT_CHAPTER_RECITER_ID,
  isKnownChapterReciterId,
} from "@/lib/chapter-reciters";

const CDN_BASE = "https://audio.qurancdn.com/";

type QuranComVersePayload = {
  verse?: {
    audio?: { url?: string };
  };
};

function parseVerseKey(key: string): { chapter: number; verse: number } | null {
  const m = /^(\d+):(\d+)$/.exec(key.trim());
  if (!m) return null;
  const chapter = Number(m[1]);
  const verse = Number(m[2]);
  if (chapter < 1 || chapter > 114 || verse < 1) return null;
  return { chapter, verse };
}

/** GET ?key=2:3&reciter=7 — per-ayah MP3 via Quran.com (same reciter ids as chapter audio). */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawKey = searchParams.get("key")?.trim() ?? "";
  const parsed = parseVerseKey(rawKey);
  if (!parsed) {
    return NextResponse.json(
      { ok: false as const, error: "Invalid verse key (use e.g. 2:3)" },
      { status: 400 }
    );
  }

  let reciterId = DEFAULT_CHAPTER_RECITER_ID;
  const reciterParam = searchParams.get("reciter");
  if (reciterParam !== null && reciterParam !== "") {
    const n = Number(reciterParam);
    if (!Number.isInteger(n) || !isKnownChapterReciterId(n)) {
      return NextResponse.json(
        { ok: false as const, error: "Invalid reciter id" },
        { status: 400 }
      );
    }
    reciterId = n;
  }

  const apiUrl = `https://api.quran.com/api/v4/verses/by_key/${encodeURIComponent(
    rawKey
  )}?audio=${reciterId}&words=false`;
  try {
    const res = await fetch(apiUrl, { cache: "no-store" });
    if (!res.ok) {
      return NextResponse.json(
        {
          ok: false as const,
          error: `Could not fetch verse audio metadata (HTTP ${res.status})`,
        },
        { status: 502 }
      );
    }
    const json = (await res.json()) as QuranComVersePayload;
    const rel = json.verse?.audio?.url?.trim();
    if (!rel) {
      return NextResponse.json(
        { ok: false as const, error: "No verse audio in API response" },
        { status: 502 }
      );
    }
    const audioUrl = rel.startsWith("http") ? rel : `${CDN_BASE}${rel.replace(/^\//, "")}`;
    return NextResponse.json({
      ok: true as const,
      audioUrl,
      verseKey: rawKey,
      reciterId,
    });
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Failed to fetch verse audio metadata";
    return NextResponse.json(
      { ok: false as const, error: message },
      { status: 503 }
    );
  }
}
