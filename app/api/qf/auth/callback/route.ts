import { NextRequest, NextResponse } from "next/server";
import {
  decodeBase64UrlJson,
  decodeJwtPayload,
  getQfOAuthConfig,
  QF_OAUTH_TX_COOKIE,
  qfSessionCookiePayload,
  type QfOAuthTransaction,
} from "@/lib/qf-user-auth";

type TokenResponse = {
  access_token: string;
  refresh_token?: string;
  id_token?: string;
  expires_in?: number;
  scope?: string;
  token_type?: string;
};

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const error = request.nextUrl.searchParams.get("error");
  const redirectBase = new URL("/connect", request.url);

  if (error) {
    redirectBase.searchParams.set("qf_error", error);
    return NextResponse.redirect(redirectBase);
  }

  const tx = decodeBase64UrlJson<QfOAuthTransaction>(
    request.cookies.get(QF_OAUTH_TX_COOKIE)?.value
  );

  if (!code || !state || !tx || tx.state !== state) {
    redirectBase.searchParams.set("qf_error", "invalid_oauth_state");
    return NextResponse.redirect(redirectBase);
  }

  const config = getQfOAuthConfig();
  const params = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: tx.redirectUri,
    code_verifier: tx.codeVerifier,
  });

  if (!config.clientSecret) {
    params.set("client_id", config.clientId);
  }

  const headers: HeadersInit = {
    "Content-Type": "application/x-www-form-urlencoded",
    Accept: "application/json",
  };

  if (config.clientSecret) {
    headers.Authorization = `Basic ${Buffer.from(
      `${config.clientId}:${config.clientSecret}`
    ).toString("base64")}`;
  }

  const tokenRes = await fetch(`${config.authBaseUrl}/oauth2/token`, {
    method: "POST",
    headers,
    body: params.toString(),
    cache: "no-store",
  });

  if (!tokenRes.ok) {
    redirectBase.searchParams.set("qf_error", "token_exchange_failed");
    return NextResponse.redirect(redirectBase);
  }

  const token = (await tokenRes.json()) as TokenResponse;
  const claims = decodeJwtPayload<{ nonce?: string }>(token.id_token);
  if (token.id_token && claims?.nonce !== tx.nonce) {
    redirectBase.searchParams.set("qf_error", "invalid_id_token_nonce");
    return NextResponse.redirect(redirectBase);
  }

  const destination = new URL(tx.returnTo || "/connect", request.url);
  destination.searchParams.set("qf_connected", "1");
  const response = NextResponse.redirect(destination);
  response.cookies.delete(QF_OAUTH_TX_COOKIE);

  const cookiePayload = qfSessionCookiePayload({
    accessToken: token.access_token,
    refreshToken: token.refresh_token,
    idToken: token.id_token,
    expiresAt: Date.now() + (token.expires_in ?? 3600) * 1000,
    scope: token.scope,
    tokenType: token.token_type,
  });

  const baseCookie = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: request.nextUrl.protocol === "https:",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  };

  response.cookies.set(cookiePayload.access.name, cookiePayload.access.value, baseCookie);
  if (cookiePayload.refresh) {
    response.cookies.set(cookiePayload.refresh.name, cookiePayload.refresh.value, baseCookie);
  }
  if (cookiePayload.id) {
    response.cookies.set(cookiePayload.id.name, cookiePayload.id.value, baseCookie);
  }
  response.cookies.set(cookiePayload.meta.name, cookiePayload.meta.value, baseCookie);

  return response;
}
