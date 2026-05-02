import { headers } from "next/headers";

/** Same host/proto as the incoming request (works on any dev port). */
export async function appOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const port = process.env.PORT ?? "3000";
  if (!host) return `http://127.0.0.1:${port}`;
  const proto = h.get("x-forwarded-proto") ?? "http";
  return `${proto}://${host}`;
}
