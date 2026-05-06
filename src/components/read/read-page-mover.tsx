"use client";

import {
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";

/** Fixed bottom-right mushaf page controls (prev · number · next). */
export function ReadPageMover({
  view,
  mushafPage,
  firstSurahPage,
  lastSurahPage,
}: {
  view: "mushaf" | "translation";
  mushafPage: number;
  firstSurahPage: number;
  lastSurahPage: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (view !== "mushaf") return null;

  const canPrevPage = mushafPage > firstSurahPage;
  const canNextPage = mushafPage < lastSurahPage;

  function goToPage(nextPage: number) {
    const p = new URLSearchParams(searchParams.toString());
    p.set("view", "mushaf");
    p.set("p", String(nextPage));
    router.push(`${pathname}?${p.toString()}`);
  }

  return (
    <div className="fixed bottom-0 right-0 z-[9998] p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div
        className="flex items-center gap-2 rounded-full border border-app-border bg-app-card/95 px-3 py-2 text-[11px] text-app-muted shadow-sm backdrop-blur-md"
        aria-label="Mushaf page within surah"
      >
        <button
          type="button"
          aria-label="Previous mushaf page in surah"
          disabled={!canPrevPage}
          onClick={() => goToPage(mushafPage - 1)}
          className="rounded-lg px-2 py-1 hover:bg-app-accent-muted hover:text-app-text disabled:opacity-30"
        >
          ←
        </button>
        <span className="min-w-[2ch] tabular-nums text-app-text">{mushafPage}</span>
        <button
          type="button"
          aria-label="Next mushaf page in surah"
          disabled={!canNextPage}
          onClick={() => goToPage(mushafPage + 1)}
          className="rounded-lg px-2 py-1 hover:bg-app-accent-muted hover:text-app-text disabled:opacity-30"
        >
          →
        </button>
      </div>
    </div>
  );
}
