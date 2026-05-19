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

export async function getQfAccessToken(options?: {
  forceRefresh?: boolean;
}): Promise<string> {
  if (
    !options?.forceRefresh &&
    cachedToken &&
    cachedToken.expiresAt > Date.now() + 30_000
  ) {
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

function shouldRefreshToken(res: Response): boolean {
  return res.status === 401 || res.status === 403;
}

async function contentFetch(
  url: URL,
  clientId: string,
  token: string
): Promise<Response> {
  return fetch(url, {
    headers: {
      "x-auth-token": token,
      "x-client-id": clientId,
      Accept: "application/json",
    },
    cache: "no-store",
  });
}

/**
 * GET a path under the content API (path must start with `/content/...`).
 */
export async function qfContentGet(
  path: string,
  query?: Record<string, string | undefined>
): Promise<Response> {
  const { clientId } = assertCredentials();
  const url = new URL(
    path.startsWith("http") ? path : `${CONTENT_BASE}${path.startsWith("/") ? "" : "/"}${path}`
  );
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v != null && v !== "") url.searchParams.set(k, v);
    }
  }

  const token = await getQfAccessToken();
  const res = await contentFetch(url, clientId, token);
  if (!shouldRefreshToken(res)) return res;

  cachedToken = null;
  const freshToken = await getQfAccessToken({ forceRefresh: true });
  return contentFetch(url, clientId, freshToken);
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

export async function fetchPublicQuranComTafsirByAyah(
  verseKey: string,
  resourceId: number
): Promise<TafsirByAyahPayload | null> {
  const url = `https://api.quran.com/api/v4/tafsirs/${resourceId}/by_ayah/${encodeURIComponent(
    verseKey
  )}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) return null;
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

export async function fetchTafsirByAyahWithFallback(
  verseKey: string,
  resourceId: number
): Promise<TafsirByAyahPayload | null> {
  try {
    return await fetchTafsirByAyah(verseKey, resourceId);
  } catch (error) {
    console.warn(
      "QF tafsir fetch failed; trying public Quran.com fallback",
      error
    );
    return fetchPublicQuranComTafsirByAyah(verseKey, resourceId);
  }
}
