import { NextResponse } from "next/server";
import { CHAPTER_RECITERS } from "@/lib/chapter-reciters";

/** Quran.com-aligned chapter reciter IDs (same allowlist as `/api/chapter-audio`). */
export async function GET() {
  return NextResponse.json({
    recitations: CHAPTER_RECITERS.map((r) => ({
      id: r.id,
      label: r.label,
    })),
  });
}
