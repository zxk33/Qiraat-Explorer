import { QuranClient } from "@quranjs/api";

let client: QuranClient | null = null;

export function getQuranClient() {
  if (!client) {
    client = new QuranClient({
      clientId: process.env.QF_CLIENT_ID!,
      clientSecret: process.env.QF_CLIENT_SECRET!,
    });
  }

  return client;
}
