import { createHash, randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  base64Url,
  encodeCookieJson,
  getQfOAuthConfig,
  QF_OAUTH_TX_COOKIE,
  type QfOAuthTransaction,
} from "@/lib/qf-user-auth";

function absoluteCallbackUrl(request: NextRequest): string {
  const configured = process.env.QF_REDIRECT_URI?.trim();
  if (configured) return configured;
  return new URL("/api/qf/auth/callback", request.url).toString();
}

export async function GET(request: NextRequest) {
  const config = getQfOAuthConfig();
  const state = base64Url(randomBytes(32));
  const nonce = base64Url(randomBytes(32));
  const codeVerifier = base64Url(randomBytes(48));
  const codeChallenge = base64Url(createHash("sha256").update(codeVerifier).digest());
  const redirectUri = absoluteCallbackUrl(request);
  const returnTo = request.nextUrl.searchParams.get("returnTo") || "/connect";

  const authUrl = new URL(`${config.authBaseUrl}/oauth2/auth`);
  authUrl.searchParams.set("client_id", config.clientId);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("scope", config.scopes);
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("nonce", nonce);
  authUrl.searchParams.set("code_challenge", codeChallenge);
  authUrl.searchParams.set("code_challenge_method", "S256");

  const tx: QfOAuthTransaction = {
    state,
    nonce,
    codeVerifier,
    redirectUri,
    returnTo,
  };

  const response = NextResponse.redirect(authUrl);
  response.cookies.set(QF_OAUTH_TX_COOKIE, encodeCookieJson(tx), {
    httpOnly: true,
    sameSite: "lax",
    secure: request.nextUrl.protocol === "https:",
    path: "/",
    maxAge: 10 * 60,
  });
  return response;
}
