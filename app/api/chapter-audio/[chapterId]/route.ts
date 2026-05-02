import { NextResponse } from "next/server";
import {
  DEFAULT_CHAPTER_RECITER_ID,
  isKnownChapterReciterId,
} from "@/lib/chapter-reciters";

type QuranComChapterAudioPayload = {
  audio_file?: { audio_url?: string };
};

export async function GET(
  request: Request,
  context: { params: Promise<{ chapterId: string }> }
) {
  const { chapterId: raw } = await context.params;
  const chapterId = Number(raw);
  if (!Number.isInteger(chapterId) || chapterId < 1 || chapterId > 114) {
    return NextResponse.json(
      { ok: false as const, error: "Invalid chapter (1–114)" },
      { status: 400 }
    );
  }

  const { searchParams } = new URL(request.url);
  const reciterParam = searchParams.get("reciter");
  let reciterId = DEFAULT_CHAPTER_RECITER_ID;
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

  const url = `https://api.quran.com/api/v4/chapter_recitations/${reciterId}/${chapterId}`;
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) {
      return NextResponse.json(
        {
          ok: false as const,
          error: `Could not fetch recitation (HTTP ${res.status})`,
        },
        { status: 502 }
      );
    }
    const json = (await res.json()) as QuranComChapterAudioPayload;
    const audioUrl = json.audio_file?.audio_url?.trim();
    if (!audioUrl) {
      return NextResponse.json(
        { ok: false as const, error: "No audio URL in API response" },
        { status: 502 }
      );
    }
    return NextResponse.json({
      ok: true as const,
      audioUrl,
      chapterId,
      reciterId,
    });
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Failed to fetch recitation metadata";
    return NextResponse.json(
      { ok: false as const, error: message },
      { status: 503 }
    );
  }
}
