"use client";

import Link from "next/link";
import {
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { SurahAudioPlayer } from "@/app/components/surah-audio-player";

type ViewMode = "mushaf" | "translation";
type Qiraat = "hafs" | "warsh" | "khalaf";

function parseQiraat(v: string | null): Qiraat {
  if (v === "hafs") return "hafs";
  if (v === "warsh") return "warsh";
  if (v === "khalaf") return "khalaf";
  return "hafs";
}

export function ReadStudyDock({
  chapterId,
  view,
  mushafPage,
  defaultStartPage,
  firstSurahPage,
  lastSurahPage,
}: {
  chapterId: number;
  view: ViewMode;
  mushafPage: number;
  defaultStartPage: number;
  firstSurahPage: number;
  lastSurahPage: number;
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

  const canPrevPage = mushafPage > firstSurahPage;
  const canNextPage = mushafPage < lastSurahPage;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-app-border bg-[color-mix(in_oklab,var(--background)_88%,transparent)] backdrop-blur-md supports-[padding:env(safe-area-inset-bottom)]:pb-[env(safe-area-inset-bottom)]">
      <div className="study-dock-inner mx-auto max-w-[var(--study-max)] px-4 py-2.5 sm:py-3">
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 gap-y-2">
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
                className={`rounded-full px-3 py-1 text-[11px] font-medium ${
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
                className={`rounded-full px-3 py-1 text-[11px] font-medium ${
                  view === "translation"
                    ? "bg-app-card-elevated text-app-text shadow-[var(--shadow-study)]"
                    : "text-app-muted hover:text-app-text"
                }`}
              >
                Translation
              </button>
            </div>

            {view === "mushaf" ? (
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-app-muted">
                <button
                  type="button"
                  aria-label="Previous mushaf page in surah"
                  disabled={!canPrevPage}
                  onClick={() => {
                    navigateView("mushaf", mushafPage - 1);
                  }}
                  className="rounded-md border border-transparent px-2 py-1 hover:border-app-border disabled:opacity-30"
                >
                  ← Page
                </button>
                <span className="tabular-nums text-app-text">
                  {mushafPage}
                </span>
                <button
                  type="button"
                  aria-label="Next mushaf page in surah"
                  disabled={!canNextPage}
                  onClick={() => {
                    navigateView("mushaf", mushafPage + 1);
                  }}
                  className="rounded-md border border-transparent px-2 py-1 hover:border-app-border disabled:opacity-30"
                >
                  Page →
                </button>
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px]">
            <div className="flex items-center gap-2 border-r border-app-border pr-4">
              <span className="text-app-muted uppercase tracking-wider">
                Qirāʾah
              </span>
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
            </div>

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

            <button
              type="button"
              onClick={toggleCompare}
              className={
                compareOn
                  ? "font-medium text-app-accent"
                  : "text-app-muted hover:text-app-text"
              }
            >
              Compare
            </button>
          </div>

          <SurahAudioPlayer chapterId={chapterId} variant="dock" />
        </div>
      </div>
    </div>
  );
}
