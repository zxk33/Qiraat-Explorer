"use client";

import Link from "next/link";
import {
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import { useCallback, useEffect, useState } from "react";

type ViewMode = "mushaf" | "translation";
type Qiraat = "hafs" | "warsh" | "khalaf";

function parseQiraat(v: string | null): Qiraat {
  if (v === "warsh") return "warsh";
  if (v === "khalaf") return "khalaf";
  return "hafs";
}

/** Inline Mushaf / Translation + qirāʾah links (replaces the old fixed bottom dock bar). */
export function ReadChapterToolbar({
  chapterId,
  view,
  mushafPage,
  defaultStartPage,
}: {
  chapterId: number;
  view: ViewMode;
  mushafPage: number;
  defaultStartPage: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [qiraat, setQiraat] = useState<Qiraat>(() =>
    parseQiraat(searchParams.get("q"))
  );

  useEffect(() => {
    setQiraat(parseQiraat(searchParams.get("q")));
  }, [searchParams]);

  const mergeQuery = useCallback(
    (updates: Record<string, string | null>) => {
      const p = new URLSearchParams(searchParams.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (v === null || v === "") p.delete(k);
        else p.set(k, v);
      }
      const q = p.toString();
      router.push(q ? `${pathname}?${q}` : pathname);
    },
    [pathname, router, searchParams]
  );

  const compareOn = searchParams.get("compare") === "1";

  function navigateView(nextView: ViewMode, page?: number) {
    const p = new URLSearchParams(searchParams.toString());
    if (nextView === "translation") {
      p.set("view", "translation");
    } else {
      p.set("view", "mushaf");
      const pg = page ?? defaultStartPage;
      p.set("p", String(pg));
    }
    router.push(`${pathname}?${p.toString()}`);
  }

  function setQiraatRoute(next: Qiraat) {
    if (next === "khalaf") {
      router.push(`/khalaf-mushaf?s=${chapterId}`);
      return;
    }
    setQiraat(next);
    mergeQuery({ q: next });
  }

  function toggleCompare() {
    mergeQuery({ compare: compareOn ? null : "1" });
  }

  return (
    <div className="mb-10 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border border-app-border bg-app-card/70 px-4 py-3 text-[11px] backdrop-blur-sm">
      <div
        role="tablist"
        aria-label="Reading layout"
        className="inline-flex rounded-full border border-app-border p-0.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={view === "mushaf"}
          onClick={() =>
            navigateView(
              "mushaf",
              view === "translation" ? defaultStartPage : mushafPage
            )
          }
          className={`rounded-full px-3 py-1 font-medium ${
            view === "mushaf"
              ? "bg-app-card-elevated text-app-text shadow-[var(--shadow-study)]"
              : "text-app-muted hover:text-app-text"
          }`}
        >
          Mushaf
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === "translation"}
          onClick={() => navigateView("translation")}
          className={`rounded-full px-3 py-1 font-medium ${
            view === "translation"
              ? "bg-app-card-elevated text-app-text shadow-[var(--shadow-study)]"
              : "text-app-muted hover:text-app-text"
          }`}
        >
          Translation
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-l border-app-border pl-4">
        <span className="text-app-muted uppercase tracking-wider">Qirāʾah</span>
        <button
          type="button"
          onClick={() => setQiraatRoute("hafs")}
          className={
            qiraat === "hafs"
              ? "font-medium text-app-accent"
              : "text-app-muted hover:text-app-text"
          }
        >
          Ḥafṣ
        </button>
        <span className="text-app-border">/</span>
        <button
          type="button"
          onClick={() => setQiraatRoute("warsh")}
          className={
            qiraat === "warsh"
              ? "font-medium text-app-accent"
              : "text-app-muted hover:text-app-text"
          }
        >
          Warš
        </button>
        <Link
          href={`/khalaf-mushaf?s=${chapterId}`}
          className={
            pathname.startsWith("/khalaf")
              ? "font-medium text-app-accent"
              : "text-app-muted hover:text-app-text"
          }
        >
          Khalaf
        </Link>
      </div>

      <button
        type="button"
        onClick={toggleCompare}
        className={`rounded-full border border-transparent px-2 py-1 font-medium hover:border-app-border ${
          compareOn ? "text-app-accent" : "text-app-muted hover:text-app-text"
        }`}
      >
        Compare
      </button>
    </div>
  );
}
