import Link from "next/link";
import { fetchQfCollections } from "@/lib/qf-user-api";
import { getQfOAuthConfig, readQfIdentity, readQfUserSession } from "@/lib/qf-user-auth";

function countCollections(data: unknown): number | null {
  if (!data || typeof data !== "object") return null;
  const obj = data as {
    collections?: unknown[];
    edges?: unknown[];
    data?: { collections?: unknown[]; edges?: unknown[] };
  };
  if (Array.isArray(obj.collections)) return obj.collections.length;
  if (Array.isArray(obj.edges)) return obj.edges.length;
  if (Array.isArray(obj.data?.collections)) return obj.data.collections.length;
  if (Array.isArray(obj.data?.edges)) return obj.data.edges.length;
  return null;
}

export default async function ConnectPage({
  searchParams,
}: {
  searchParams: Promise<{ qf_error?: string; qf_connected?: string }>;
}) {
  const sp = await searchParams;
  const session = await readQfUserSession();
  const identity = await readQfIdentity();
  const config = getQfOAuthConfig();

  let collections:
    | { ok: true; count: number | null }
    | { ok: false; error: string }
    | null = null;

  if (session) {
    try {
      const data = await fetchQfCollections(3);
      collections = { ok: true, count: countCollections(data) };
    } catch (error) {
      collections = {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Could not call the User API.",
      };
    }
  }

  const displayName =
    identity?.name || identity?.preferredUsername || identity?.email || identity?.sub;

  return (
    <main className="mx-auto max-w-[820px] px-5 pb-20 pt-12 md:px-8 md:pt-16">
      <nav aria-label="Breadcrumb" className="mb-12 text-[13px] text-app-muted">
        <Link href="/" className="transition hover:text-app-accent">
          Home
        </Link>
        <span className="mx-2 opacity-35" aria-hidden>
          /
        </span>
        <span className="text-app-text">Quran.Foundation</span>
      </nav>

      <header className="mb-10">
        <p className="mb-3 text-[12px] tracking-wide text-app-muted uppercase">
          Connected Apps
        </p>
        <h1 className="font-reading text-[2rem] font-semibold tracking-tight text-app-text">
          Quran.Foundation Account
        </h1>
        <p className="mt-4 max-w-xl text-[15px] leading-7 text-app-muted">
          Sign in with Quran.Foundation OAuth, then this app calls the authenticated User API
          from the backend.
        </p>
      </header>

      {sp.qf_error ? (
        <p className="mb-6 rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-[14px] text-red-700 dark:text-red-200">
          Quran.Foundation connection failed: {sp.qf_error}
        </p>
      ) : null}

      {sp.qf_connected ? (
        <p className="mb-6 rounded-xl border border-app-accent/25 bg-app-accent-muted px-4 py-3 text-[14px] text-app-accent">
          Quran.Foundation connected successfully.
        </p>
      ) : null}

      <section className="rounded-2xl border border-app-border bg-app-card p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-[13px] text-app-muted">OAuth status</p>
            <p className="mt-2 text-xl font-semibold text-app-text">
              {session ? "Connected" : "Not connected"}
            </p>
            {displayName ? (
              <p className="mt-2 text-[14px] text-app-muted">{displayName}</p>
            ) : null}
          </div>

          {session ? (
            <form action="/api/qf/auth/logout" method="post">
              <button
                type="submit"
                className="rounded-full border border-app-border px-5 py-2 text-[13px] font-medium text-app-text hover:border-app-accent/45"
              >
                Disconnect
              </button>
            </form>
          ) : (
            <Link
              href="/api/qf/auth/start?returnTo=/connect"
              className="inline-flex rounded-full border border-app-accent/45 bg-app-accent-muted px-5 py-2 text-[13px] font-medium text-app-accent"
            >
              Sign in with Quran.Foundation
            </Link>
          )}
        </div>

        <div className="mt-8 border-t border-app-border pt-6">
          <p className="text-[13px] text-app-muted">User API proof</p>
          {session ? (
            collections?.ok ? (
              <p className="mt-2 text-[15px] leading-7 text-app-text">
                Authenticated call to{" "}
                <code className="rounded bg-app-card-elevated px-1 font-mono text-[12px]">
                  /auth/v1/collections
                </code>{" "}
                succeeded
                {collections.count != null ? ` with ${collections.count} returned item(s)` : ""}.
              </p>
            ) : (
              <p className="mt-2 text-[15px] leading-7 text-amber-800 dark:text-amber-200">
                OAuth session exists, but the User API call did not succeed yet:{" "}
                {collections?.error}
              </p>
            )
          ) : (
            <p className="mt-2 text-[15px] leading-7 text-app-muted">
              Connect your account to test a Quran.Foundation User API call.
            </p>
          )}
        </div>

        <dl className="mt-8 grid gap-3 text-[13px] sm:grid-cols-2">
          <div className="rounded-xl border border-app-border bg-app-card-elevated p-4">
            <dt className="text-app-muted">OAuth base</dt>
            <dd className="mt-1 break-all font-mono text-[11px] text-app-text">
              {config.authBaseUrl}
            </dd>
          </div>
          <div className="rounded-xl border border-app-border bg-app-card-elevated p-4">
            <dt className="text-app-muted">User API base</dt>
            <dd className="mt-1 break-all font-mono text-[11px] text-app-text">
              {config.userApiBaseUrl}
            </dd>
          </div>
        </dl>
      </section>
    </main>
  );
}
