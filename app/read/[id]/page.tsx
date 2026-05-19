import Link from "next/link";
import { Suspense } from "react";
import { MushafPrintedNav } from "@/app/components/mushaf-printed-nav";
import { MushafRiwayahSelect } from "@/app/components/mushaf-riwayah-select";
import { MushafSurahSelect } from "@/app/components/mushaf-surah-select";
import { ReaderAyah } from "@/app/components/reader-ayah";
import { ReaderReadingOptions } from "@/app/components/reader-reading-options";
import { SurahAudioButton } from "@/app/components/surah-audio-button";
import { FloatingAudioButton } from "@/src/components/audio/floating-audio-button";
import { formatTranslationText } from "@/lib/format-translation";
import {
  getKhalafMushafLinesHtml,
  getWarshMushafLinesHtml,
} from "@/lib/khalaf-mushaf-html";
import { fetchQcfV2MushafPageFromQuranCom } from "@/lib/quran-com-public";
import {
  getMushafRiwayahLabel,
  parseMushafRiwayah,
} from "@/lib/riwayah-options";
import { sanitizeArabicDisplay } from "@/lib/sanitize-arabic-display";
import { formatSurahTitleWithTransliteration } from "@/lib/surah-title";
import {
  loadChapterById,
  loadChaptersList,
  loadTranslationVersesForChapter,
  type TranslationVerseRow,
} from "@/lib/server-quran-data";
import { getMushafPageBoundsForSurah } from "@/lib/surah-mushaf-page-fallback";
import {
  getMadinahMushafPage,
  MADINAH_MAX_PAGE,
  MADINAH_MIN_PAGE,
} from "@/src/data/mushaf/madinah/index";
import { MushafPrintedPage } from "@/src/components/mushaf/mushaf-page";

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
  revelationPlace?: string;
  versesCount?: number;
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
      revelationPlace: c.revelationPlace,
      versesCount: c.versesCount,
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

async function getMushafSurahOptions() {
  try {
    const rows = await loadChaptersList();
    return rows.map((c) => {
      const [startPage] = getMushafPageBoundsForSurah(c.id);
      return {
        id: c.id,
        name: c.translatedName?.name?.trim() || c.nameSimple,
        transliteration: c.nameSimple,
        arabicName: c.nameArabic,
        startPage,
      };
    });
  } catch {
    return Array.from({ length: 114 }, (_, i) => {
      const id = i + 1;
      const [startPage] = getMushafPageBoundsForSurah(id);
      return {
        id,
        name: `Surah ${id}`,
        arabicName: "",
        startPage,
      };
    });
  }
}

function formatRev(s?: string): string | null {
  const t = s?.trim();
  if (!t) return null;
  return t.charAt(0).toUpperCase() + t.slice(1).replace(/_/g, " ");
}

function parseMushafPrintedPage(raw?: string | string[]): number {
  const p = Array.isArray(raw) ? raw[0] : raw;
  const n = parseInt(p ?? "", 10);
  if (!Number.isFinite(n)) return MADINAH_MIN_PAGE;
  return Math.min(MADINAH_MAX_PAGE, Math.max(MADINAH_MIN_PAGE, n));
}

function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  fallback: T
): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((resolve) => {
      setTimeout(() => resolve(fallback), ms);
    }),
  ]);
}

export default async function ChapterPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    mode?: string;
    mushafPage?: string;
    riwayah?: string;
  }>;
}) {
  const { id } = await params;
  const sp = await searchParams;

  const isMushaf = sp.mode === "mushaf";
  const mushafPrintedPage = parseMushafPrintedPage(sp.mushafPage);
  const riwayah = parseMushafRiwayah(sp.riwayah);
  const riwayahLabel = getMushafRiwayahLabel(riwayah);
  const isKhalafAnnotatedPage =
    isMushaf && riwayah === "khalaf" && mushafPrintedPage === 1;
  const isWarshAnnotatedPage =
    isMushaf &&
    riwayah === "warsh" &&
    (mushafPrintedPage === 1 ||
      mushafPrintedPage === 591 ||
      mushafPrintedPage === 592);
  const isAnnotatedRiwayahPage =
    isKhalafAnnotatedPage || isWarshAnnotatedPage;

  const mushafPayload = isMushaf
    ? getMadinahMushafPage(mushafPrintedPage)
    : null;
  const qcfLinesPromise = isMushaf && !isAnnotatedRiwayahPage
    ? withTimeout(
        fetchQcfV2MushafPageFromQuranCom(mushafPrintedPage).catch(() => null),
        2200,
        null
      )
    : Promise.resolve(null);
  const khalafHtmlLinesPromise =
    isKhalafAnnotatedPage
      ? withTimeout(
          getKhalafMushafLinesHtml(mushafPrintedPage)
            .then((r) => r.linesHtml)
            .catch(() => null),
          2200,
          null
        )
      : Promise.resolve(null);
  const warshHtmlLinesPromise =
    isWarshAnnotatedPage
      ? withTimeout(
          getWarshMushafLinesHtml(mushafPrintedPage)
            .then((r) => r.linesHtml)
            .catch(() => null),
          2200,
          null
        )
      : Promise.resolve(null);

  const [
    chapter,
    verses,
    mushafSurahOptions,
    qcfLines,
    khalafHtmlLines,
    warshHtmlLines,
  ] = await Promise.all([
    getChapter(id),
    isMushaf ? Promise.resolve([] as Verse[]) : loadTranslationVersesForChapter(id),
    isMushaf ? getMushafSurahOptions() : Promise.resolve([]),
    qcfLinesPromise,
    khalafHtmlLinesPromise,
    warshHtmlLinesPromise,
  ]);

  const subLabel =
    formatSurahTitleWithTransliteration({
      nameSimple: chapter.nameSimple,
      translatedName: chapter.translatedName?.name,
    });
  const rev = formatRev(chapter.revelationPlace);
  const versesCount =
    chapter.versesCount ?? (verses.length > 0 ? verses.length : null);
  const annotatedHtmlLines = khalafHtmlLines ?? warshHtmlLines;

  const nextHref =
    chapter.id < 114 ? `/read/${chapter.id + 1}` : null;

  if (isMushaf) {
    return (
      <div
        className="min-h-screen bg-[var(--mushaf-reader-bg)]"
        style={{ background: "var(--mushaf-reader-bg)" }}
      >
        <div
          className="mushaf-reading-toolbar"
          style={{
            position: "sticky",
            top: "56px",
            zIndex: 30,
            borderBottom: "1px solid var(--app-border)",
            background: "color-mix(in oklab, var(--background) 92%, transparent)",
            padding: "0.5rem 1rem",
            backdropFilter: "blur(18px)",
          }}
        >
          <div
            className="mushaf-reading-toolbar-inner"
            style={{
              display: "flex",
              width: "min(100%, 720px)",
              marginInline: "auto",
              flexDirection: "column",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            <div
              className="grid w-full grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
              style={{ display: "grid", alignItems: "center", gap: "0.5rem", width: "100%" }}
            >
              <MushafSurahSelect
                currentId={chapter.id}
                options={mushafSurahOptions}
              />
              <MushafRiwayahSelect currentRiwayah={riwayah} />
              <p className="font-mono text-[12px] tabular-nums text-app-muted">
                {mushafPrintedPage} / {MADINAH_MAX_PAGE}
              </p>
            </div>
            <p className="text-center text-[11px] font-medium text-app-muted">
              {riwayahLabel}
            </p>
            <Suspense fallback={null}>
              <ReaderReadingOptions />
            </Suspense>
            <Suspense fallback={null}>
              <MushafPrintedNav />
            </Suspense>
          </div>
        </div>

        {!mushafPayload ? (
          <p className="px-4 py-20 text-center text-app-muted">
            Could not load line data for printed page {mushafPrintedPage}.
            Try another page between {MADINAH_MIN_PAGE} and {MADINAH_MAX_PAGE}.
          </p>
        ) : (
          <MushafPrintedPage
            lines={mushafPayload.lines}
            qcfLines={annotatedHtmlLines ? undefined : qcfLines ?? undefined}
            htmlLines={annotatedHtmlLines ?? undefined}
            surahArabicName={chapter.nameArabic}
            surahEnglishName={subLabel}
            showKhalafKey={riwayah === "khalaf" && mushafPrintedPage === 1}
            showWarshKey={
              riwayah === "warsh" &&
              (mushafPrintedPage === 1 ||
                mushafPrintedPage === 591 ||
                mushafPrintedPage === 592)
            }
            shortLineIndexes={mushafPayload.shortLineIndexes}
            pageNumber={mushafPrintedPage}
          />
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-[calc(var(--study-float-pad)+env(safe-area-inset-bottom,0px))]">
      <main className="reader-shell">
        <div className="mb-10">
          <Link
            href="/read"
            className="reader-text-action text-[13px] text-app-muted hover:text-app-accent"
          >
            ← Browse surahs and juz
          </Link>
        </div>

        <header className="mb-10 text-center">
          <h1 className="font-reading text-2xl font-semibold tracking-tight text-app-text sm:text-3xl">
            {subLabel}
          </h1>
          {chapter.nameArabic ? (
            <p
              dir="rtl"
              lang="ar"
              className="arabic-display-title mx-auto mt-4 max-w-3xl text-[clamp(2rem,5vw,3.15rem)] text-app-text"
            >
              {sanitizeArabicDisplay(chapter.nameArabic)}
            </p>
          ) : null}

          {(rev || versesCount != null) && (
            <p className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[12px] text-app-muted tabular-nums">
              {rev ? <span>{rev}</span> : null}
              {rev && versesCount != null ? (
                <span className="text-app-border" aria-hidden>
                  ·
                </span>
              ) : null}
              {versesCount != null ? (
                <span>{versesCount} verses</span>
              ) : null}
            </p>
          )}

          <p className="mt-4 text-[13px] text-app-muted">
            Surah {chapter.id}
          </p>
        </header>

        <div className="mb-10 flex justify-center">
          <Suspense fallback={null}>
            <ReaderReadingOptions />
          </Suspense>
        </div>

        <div className="mb-8">
          <SurahAudioButton
            chapterId={chapter.id}
            chapterName={subLabel}
          />
        </div>

        <div className="mb-8 flex justify-center">
          <Link
            href="/focus?autostart=reading"
            className="rounded-full border border-app-border bg-app-card px-4 py-1.5 text-[12px] font-medium text-app-muted transition hover:border-app-accent/45 hover:text-app-accent"
          >
            Start Focus Session
          </Link>
        </div>

        {verses.length === 0 ? (
          <p className="text-center text-[15px] text-app-muted">
            Could not load verses for this surah. Try again later.
          </p>
        ) : (
          <div className="quran-page">
            {verses.map((verse) => {
              const rawTr =
                verse.translations?.find((t) => t.resourceId === 131)?.text ??
                verse.translations?.[0]?.text ??
                "";
              const translationFormatted = formatTranslationText(rawTr);
              const translationHtml = translationFormatted || rawTr || "";
              return (
                <ReaderAyah
                  key={verse.id}
                  verse={verse}
                  translationHtml={translationHtml || ""}
                  showTranslation={true}
                />
              );
            })}
          </div>
        )}

        {nextHref ? (
          <div className="mx-auto mt-14 max-w-2xl text-center">
            <Link
              href={nextHref}
              className="reader-text-action text-[14px] font-medium text-app-accent"
            >
              Next surah →
            </Link>
          </div>
        ) : null}
      </main>

      <FloatingAudioButton
        chapterId={chapter.id}
        translationVerseCount={verses.length}
      />
    </div>
  );
}
