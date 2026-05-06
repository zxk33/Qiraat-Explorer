/**
 * Authenticated calls to Quran Foundation Content API (same OAuth flow as @quranjs/api).
 */

function normalizedBaseUrl(raw: string | undefined, fallback: string): string {
  const t = raw?.trim();
  if (!t) return fallback;
  return t.endsWith("/") ? t.slice(0, -1) : t;
}

const AUTH_BASE = normalizedBaseUrl(
  process.env.QF_OAUTH_URL,
  "https://oauth2.quran.foundation"
);

const CONTENT_BASE = normalizedBaseUrl(
  process.env.QF_CONTENT_URL || process.env.QF_API_URL,
  "https://apis.quran.foundation"
);

type CachedToken = { value: string; expiresAt: number };

let cachedToken: CachedToken | null = null;

function assertCredentials(): { clientId: string; clientSecret: string } {
  const clientId = process.env.QF_CLIENT_ID?.trim();
  const clientSecret = process.env.QF_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) {
    throw new Error(
      "Missing QF_CLIENT_ID or QF_CLIENT_SECRET in .env.local. Restart the dev server after adding them."
    );
  }
  return { clientId, clientSecret };
}

export async function getQfAccessToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 30_000) {
    return cachedToken.value;
  }
  const { clientId, clientSecret } = assertCredentials();
  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const res = await fetch(`${AUTH_BASE}/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      scope: "content",
    }).toString(),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Token request failed: ${res.status} ${err}`);
  }
  const data = (await res.json()) as {
    access_token: string;
    expires_in: number;
  };
  cachedToken = {
    value: data.access_token,
    expiresAt: Date.now() + data.expires_in * 1000,
  };
  return cachedToken.value;
}

/**
 * GET a path under the content API (path must start with `/content/...`).
 */
export async function qfContentGet(
  path: string,
  query?: Record<string, string | undefined>
): Promise<Response> {
  const { clientId } = assertCredentials();
  const token = await getQfAccessToken();
  const url = new URL(
    path.startsWith("http") ? path : `${CONTENT_BASE}${path.startsWith("/") ? "" : "/"}${path}`
  );
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v != null && v !== "") url.searchParams.set(k, v);
    }
  }
  return fetch(url, {
    headers: {
      "x-auth-token": token,
      "x-client-id": clientId,
      Accept: "application/json",
    },
    cache: "no-store",
  });
}

export type TafsirByAyahPayload = {
  text: string;
  verse_key?: string;
  resource_name?: string;
  language_name?: string;
};

/**
 * GET /content/api/v4/tafsirs/{resourceId}/by_ayah/{verseKey}
 * @see https://api-docs.quran.foundation/docs/content_apis_versioned/list-ayah-tafsirs/
 */
export async function fetchTafsirByAyah(
  verseKey: string,
  resourceId: number
): Promise<TafsirByAyahPayload | null> {
  const segment = encodeURIComponent(verseKey);
  const path = `/content/api/v4/tafsirs/${resourceId}/by_ayah/${segment}`;
  const res = await qfContentGet(path, {
    fields: "text,verse_key,resource_name,language_name",
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`${res.status} ${err}`);
  }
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
