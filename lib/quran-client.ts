import { QuranClient } from "@quranjs/api";

let client: QuranClient | null = null;

function assertQuranFoundationEnv(): void {
  const id = process.env.QF_CLIENT_ID?.trim();
  const secret = process.env.QF_CLIENT_SECRET?.trim();
  if (!id || !secret) {
    throw new Error(
      "Missing QF_CLIENT_ID or QF_CLIENT_SECRET in .env.local. Get API keys from the Quran Foundation / Quran.com developer portal, then restart the dev server."
    );
  }
}

export function getQuranClient() {
  assertQuranFoundationEnv();
  if (!client) {
    client = new QuranClient({
      clientId: process.env.QF_CLIENT_ID!.trim(),
      clientSecret: process.env.QF_CLIENT_SECRET!.trim(),
    });
  }

  return client;
}
