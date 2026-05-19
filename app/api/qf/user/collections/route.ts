import { NextResponse } from "next/server";
import { fetchQfCollections } from "@/lib/qf-user-api";

export async function GET() {
  try {
    const data = await fetchQfCollections(3);
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Could not fetch Quran.Foundation collections.",
      },
      { status: 401 }
    );
  }
}
