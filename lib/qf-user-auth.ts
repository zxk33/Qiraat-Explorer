import { cookies } from "next/headers";

const SESSION_COOKIE_PREFIX = "qf_user_";
export const QF_OAUTH_TX_COOKIE = "qf_oauth_tx";

export type QfOAuthTransaction = {
  state: string;
  nonce: string;
  codeVerifier: string;
  redirectUri: string;
  returnTo: string;
};

export type QfUserSession = {
  accessToken: string;
  refreshToken?: string;
  idToken?: string;
  expiresAt: number;
  scope?: string;
  tokenType?: string;
};

export type QfIdentity = {
  sub?: string;
  name?: string;
  email?: string;
  preferredUsername?: string;
};

export type QfOAuthConfig = {
  clientId: string;
  clientSecret?: string;
  authBaseUrl: string;
  userApiBaseUrl: string;
  scopes: string;
};

const ACCESS_COOKIE = `${SESSION_COOKIE_PREFIX}access`;
const REFRESH_COOKIE = `${SESSION_COOKIE_PREFIX}refresh`;
const ID_COOKIE = `${SESSION_COOKIE_PREFIX}id`;
const META_COOKIE = `${SESSION_COOKIE_PREFIX}meta`;

function normalizeBaseUrl(raw: string | undefined, fallback: string): string {
  const t = raw?.trim();
  if (!t) return fallback;
  return t.endsWith("/") ? t.slice(0, -1) : t;
}

function inferUserApiBaseUrl(authBaseUrl: string): string {
  if (authBaseUrl.includes("prelive")) {
    return "https://apis-prelive.quran.foundation";
  }
  return "https://apis.quran.foundation";
}

export function getQfOAuthConfig(): QfOAuthConfig {
  const clientId = process.env.QF_USER_CLIENT_ID?.trim() || process.env.QF_CLIENT_ID?.trim();
  const clientSecret =
    process.env.QF_USER_CLIENT_SECRET?.trim() || process.env.QF_CLIENT_SECRET?.trim();
  if (!clientId) {
    throw new Error("Missing QF_CLIENT_ID for Quran.Foundation OAuth.");
  }

  const authBaseUrl = normalizeBaseUrl(
    process.env.QF_USER_OAUTH_URL || process.env.QF_OAUTH_URL,
    "https://prelive-oauth2.quran.foundation"
  );

  return {
    clientId,
    clientSecret,
    authBaseUrl,
    userApiBaseUrl: normalizeBaseUrl(
      process.env.QF_USER_API_URL,
      inferUserApiBaseUrl(authBaseUrl)
    ),
    scopes:
      process.env.QF_USER_SCOPES?.trim() ||
      "openid offline_access user collection reading_session preference",
  };
}

export function base64Url(input: Buffer): string {
  return input
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

export function decodeBase64UrlJson<T>(raw: string | undefined): T | null {
  if (!raw) return null;
  try {
    const padded = raw.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(Buffer.from(padded, "base64").toString("utf8")) as T;
  } catch {
    return null;
  }
}

export function encodeCookieJson(value: unknown): string {
  return base64Url(Buffer.from(JSON.stringify(value), "utf8"));
}

export function decodeJwtPayload<T>(token: string | undefined): T | null {
  const [, payload] = token?.split(".") ?? [];
  return decodeBase64UrlJson<T>(payload);
}

export async function readQfUserSession(): Promise<QfUserSession | null> {
  const jar = await cookies();
  const accessToken = jar.get(ACCESS_COOKIE)?.value;
  if (!accessToken) return null;
  const meta = decodeBase64UrlJson<{
    expiresAt?: number;
    scope?: string;
    tokenType?: string;
  }>(jar.get(META_COOKIE)?.value);
  return {
    accessToken,
    refreshToken: jar.get(REFRESH_COOKIE)?.value,
    idToken: jar.get(ID_COOKIE)?.value,
    expiresAt: Number(meta?.expiresAt ?? 0),
    scope: meta?.scope,
    tokenType: meta?.tokenType,
  };
}

export async function readQfIdentity(): Promise<QfIdentity | null> {
  const session = await readQfUserSession();
  if (!session?.idToken) return null;
  return decodeJwtPayload<QfIdentity>(session.idToken);
}

export function qfSessionCookiePayload(session: QfUserSession) {
  return {
    access: {
      name: ACCESS_COOKIE,
      value: session.accessToken,
    },
    refresh: session.refreshToken
      ? {
          name: REFRESH_COOKIE,
          value: session.refreshToken,
        }
      : null,
    id: session.idToken
      ? {
          name: ID_COOKIE,
          value: session.idToken,
        }
      : null,
    meta: {
      name: META_COOKIE,
      value: encodeCookieJson({
        expiresAt: session.expiresAt,
        scope: session.scope,
        tokenType: session.tokenType,
      }),
    },
  };
}

export const qfUserCookieNames = [
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  ID_COOKIE,
  META_COOKIE,
  QF_OAUTH_TX_COOKIE,
] as const;
