import { NextResponse } from "next/server";

/**
 * User-safe messages for Quran Foundation client failures (no secrets).
 */
export function publicErrorFromQuranException(
  error: unknown,
  fallback: string
): string {
  if (error instanceof Error) {
    const m = error.message;
    if (
      /Missing QF_CLIENT|QF_CLIENT_ID|QF_CLIENT_SECRET|credentials/i.test(m)
    ) {
      return m;
    }
    const cause =
      error.cause instanceof Error ? ` ${error.cause.message}` : "";
    const combined = `${m}${cause}`;
    if (
      /fetch failed|Failed to fetch|ECONNREFUSED|ENOTFOUND|ECONNRESET|ETIMEDOUT|certificate|NetworkError|Load failed|socket|ConnectError|connection/i.test(
        combined
      )
    ) {
      return "Could not connect to the Quran API. Check your internet and VPN, confirm QF_CLIENT_ID and QF_CLIENT_SECRET in .env.local, then restart npm run dev.";
    }
  }
  return fallback;
}

export function nextResponseFromQuranException(
  error: unknown,
  fallback: string,
  logLabel: string
): NextResponse {
  console.error(logLabel, error);
  const message = publicErrorFromQuranException(error, fallback);
  const status = /Could not connect|Missing QF/i.test(message) ? 503 : 500;
  return NextResponse.json({ ok: false, error: message }, { status });
}
