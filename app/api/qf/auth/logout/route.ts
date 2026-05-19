import { NextRequest, NextResponse } from "next/server";
import { qfUserCookieNames } from "@/lib/qf-user-auth";

export async function POST(request: NextRequest) {
  const response = NextResponse.redirect(new URL("/connect", request.url), {
    status: 303,
  });
  for (const name of qfUserCookieNames) {
    response.cookies.delete(name);
  }
  return response;
}
