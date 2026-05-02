import Link from "next/link";
import { Suspense } from "react";
import { KhalafColoursStudyToolbar } from "@/app/components/khalaf-colours-study-toolbar";
import { MushafAnchorScroll } from "@/app/components/mushaf-anchor-scroll";
import { QiraatComparisonPanel } from "@/app/components/qiraat-comparison-panel";
import { ReadStudyDock } from "@/app/components/read-study-dock";
import { StudyVerseShell } from "@/app/components/study-verse";
import { formatTranslationText } from "@/lib/format-translation";
import { sanitizeArabicDisplay } from "@/lib/sanitize-arabic-display";
import {
  loadChapterById,
  loadTranslationVersesForChapter,
  type TranslationVerseRow,
} from "@/lib/server-quran-data";
import {
  getMushafPageBoundsForSurah,
  normalizeMushafPagesFromChapter,
} from "@/lib/surah-mushaf-page-fallback";
import { MushafPage } from "@/src/components/mushaf-page";
import { getStaticMushafPageLines } from "@/src/data/mushaf/registry";

type Verse = TranslationVerseRow;

type ChapterDetail = {
  id: number;
  nameSimple: string;
  nameArabic: string;
  pages?: number[];
  translatedName?: {
    name: string;
    languageName?: string;
  };
};

async function getChapter(id: string): Promise<ChapterDetail> {
  try {
    const c = await loadChapterById(id);
    return {
      id: c.id,
      nameSimple: c.nameSimple,
      nameArabic: c.nameArabic,
      pages: c.pages,
      translatedName: c.translatedName,
    };
  } catch {
    const numericId = Number(id) || 1;
    const bounds = getMushafPageBoundsForSurah(numericId);
    return {
      id: numericId,
      nameSimple: `Surah ${numericId}`,
      nameArabic: "",
      pages: [bounds[0], bounds[1]],
      translatedName: { name: `Surah ${numericId}` },
    };
  }
}

export default async function ChapterPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    view?: string;
    p?: string;
    compare?: string;
    q?: string;
    /** Khalaf curated colour overlays in translation/study mode */
    kc?: string;
  }>;
}) {
  const { id } = await params;
  const sp = await searchParams;

  const view: "mushaf" | "translation" =
    sp.view === "translation" ? "translation" : "mushaf";

  const showCompare = sp.compare === "1";

  const chapter = await getChapter(id);
  const pagesTuple = normalizeMushafPagesFromChapter(chapter.id, chapter.pages);
  const pages = [pagesTuple[0], pagesTuple[1]];
  const firstSurahPage = pages[0] ?? 1;
  const lastSurahPage = pages.length > 0 ? pages[pages.length - 1]! : 604;

  const pParam = Array.isArray(sp.p) ? sp.p[0] : sp.p;
  const parsedP = parseInt(pParam ?? "", 10);
  const hasExplicitPage =
    pParam !== undefined && pParam !== "" && Number.isFinite(parsedP);
  const mushafPage = hasExplicitPage
    ? Math.min(lastSurahPage, Math.max(firstSurahPage, parsedP))
    : firstSurahPage;

  let verses: Verse[] | null = null;
  if (view === "translation") {
    verses = await loadTranslationVersesForChapter(id);
  }

  const nextSurahMushafHref =
    chapter.id < 114
      ? (() => {
          const q = new URLSearchParams();
          q.set("view", "mushaf");
          if (sp.compare === "1") q.set("compare", "1");
          if (typeof sp.q === "string" && sp.q.trim()) q.set("q", sp.q);
          return `/read/${chapter.id + 1}?${q.toString()}`;
        })()
      : null;

  const subLabel =
    chapter.translatedName?.name?.trim() || chapter.nameSimple;

  return (
    <div className="min-h-screen pb-[calc(var(--study-dock-pad)+env(safe-area-inset-bottom,0px))]">
      <main className="mx-auto max-w-[var(--study-max)] px-5 pt-8 text-app-text md:px-8 md:pt-14">
        <nav
          aria-label="Breadcrumb"
          className="mb-14 flex flex-wrap gap-x-2 gap-y-1 text-[12px] text-app-muted"
        >
          <Link href="/" className="hover:text-app-accent">
            Home
          </Link>
          <span className="text-app-border">/</span>
          <Link href="/read" className="hover:text-app-accent">
            Read
          </Link>
          <span className="text-app-border">/</span>
          <span className="text-app-text">{chapter.nameSimple}</span>
        </nav>

        <header className="mb-14 text-center sm:mb-20">
          <p className="mb-6 font-mono text-[10px] tracking-[0.22em] text-app-muted uppercase">
            Surah {chapter.id}{subLabel ? ` · ${subLabel}` : ""}
          </p>
          <div
            dir="rtl"
            lang="ar"
            className="arabic-display-title text-[clamp(2.25rem,6vw,3.75rem)] font-medium text-app-text"
          >
            {sanitizeArabicDisplay(chapter.nameArabic)}
          </div>
          <h1 className="surah-title mt-4 text-[1.15rem] sm:text-xl">
            {chapter.nameSimple}
          </h1>
          <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.18em] text-app-muted">
            Mushaf {firstSurahPage}–{lastSurahPage}
          </p>
        </header>

        {showCompare ? (
          <QiraatComparisonPanel />
        ) : null}

        {view === "mushaf" ? (
          <div className="w-full min-w-0 pb-10">
            {hasExplicitPage ? (
              <MushafAnchorScroll mushafPage={mushafPage} />
            ) : null}
            {(() => {
              const lines = getStaticMushafPageLines(mushafPage);
              if (!lines) {
                return (
                  <div className="rounded-lg border border-app-border px-4 py-8 text-center text-sm text-app-muted">
                    Static 15-line mushaf for Quran page{" "}
                    <span className="tabular-nums">{mushafPage}</span> is
                    missing from the local dataset. Regenerate with{" "}
                    <code className="rounded bg-app-card-elevated px-1 font-mono text-[11px]">
                      npm run gen:mushaf
                    </code>
                    .
                  </div>
                );
              }
              return (
                <div className="mx-auto flex w-full flex-col gap-12">
                  <MushafPage lines={lines} pageNumber={mushafPage} />
                  {nextSurahMushafHref ? (
                    <div className="flex justify-center" dir="ltr">
                      <Link
                        href={nextSurahMushafHref}
                        className="inline-flex items-center justify-center rounded-full border border-[color:var(--accent-border)] bg-app-accent-muted px-6 py-3 text-[13px] font-medium text-app-accent transition hover:opacity-90"
                      >
                        Next surah
                      </Link>
                    </div>
                  ) : null}
                </div>
              );
            })()}
          </div>
        ) : null}

        {view === "translation" && verses ? (
          <>
            <Suspense fallback={null}>
              <KhalafColoursStudyToolbar />
            </Suspense>
            <div className="pb-16">
              <Suspense
                fallback={
                  <p className="py-12 text-center font-reading text-app-muted">
                    Loading verses…
                  </p>
                }
              >
                {verses.map((verse) => (
                  <StudyVerseShell
                    key={verse.id}
                    verse={verse}
                    translationDisplay={
                      formatTranslationText(
                        verse.translations?.find((t) => t.resourceId === 131)
                          ?.text ??
                          verse.translations?.[0]?.text ??
                          ""
                      ) || "No translation available."
                    }
                  />
                ))}
              </Suspense>
            </div>
          </>
        ) : null}
      </main>

      <Suspense fallback={null}>
        <ReadStudyDock
          chapterId={chapter.id}
          view={view}
          mushafPage={mushafPage}
          defaultStartPage={firstSurahPage}
          firstSurahPage={firstSurahPage}
          lastSurahPage={lastSurahPage}
        />
      </Suspense>
    </div>
  );
}
