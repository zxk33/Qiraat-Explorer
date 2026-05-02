import { NextResponse } from "next/server";

/** Quick check that the dev/prod server is listening (browser should not get ERR_CONNECTION_REFUSED here). */
export async function GET() {
  return NextResponse.json({ ok: true });
}
