import { getQfOAuthConfig, readQfUserSession } from "@/lib/qf-user-auth";

export type QfCollectionsResponse = {
  collections?: unknown[];
  edges?: unknown[];
  pageInfo?: unknown;
  [key: string]: unknown;
};

export async function qfUserGet<T>(
  path: string,
  query?: Record<string, string | number | undefined>
): Promise<T> {
  const session = await readQfUserSession();
  if (!session?.accessToken) {
    throw new Error("Not connected to Quran.Foundation.");
  }
  const { clientId, userApiBaseUrl } = getQfOAuthConfig();
  const url = new URL(
    path.startsWith("http")
      ? path
      : `${userApiBaseUrl}${path.startsWith("/") ? "" : "/"}${path}`
  );
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value != null) url.searchParams.set(key, String(value));
    }
  }

  const res = await fetch(url, {
    headers: {
      "x-auth-token": session.accessToken,
      "x-client-id": clientId,
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Quran.Foundation User API failed: ${res.status} ${text}`);
  }

  return (await res.json()) as T;
}

export async function fetchQfCollections(first = 3) {
  return qfUserGet<QfCollectionsResponse>("/auth/v1/collections", { first });
}
