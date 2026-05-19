import Link from "next/link";
import { KhalafSurahPicker } from "@/app/components/khalaf-surah-picker";
import { KhalafMushafKey } from "@/app/components/khalaf-mushaf-key";
import { MushafPage } from "@/src/components/mushaf-page";
import { loadKhalafMushafForSurahChapter } from "@/lib/khalaf-mushaf-html";
import type { ChapterPayload } from "@/lib/quran-com-public";
import { normalizeMushafPagesFromChapter } from "@/lib/surah-mushaf-page-fallback";
import { formatSurahTitleWithTransliteration } from "@/lib/surah-title";

export async function KhalafNativeMushafView({
  surahId,
  chapters,
  routeBase,
}: {
  surahId: number;
  chapters: readonly ChapterPayload[];
  routeBase: "/khalaf-mushaf" | "/khalaf-mushaf-debug";
}) {
  const chapter =
    chapters.find((c) => c.id === surahId) ?? chapters[0];

  if (!chapter) {
    return (
      <p className="text-center font-reading text-sm text-app-muted">
        Could not load chapter list from Quran.com.
      </p>
    );
  }

  const [lo, hi] = normalizeMushafPagesFromChapter(chapter.id, chapter.pages);
  const stripes = await loadKhalafMushafForSurahChapter(chapter);
  const anyStatic = stripes.some((r) => r.source === "static");
  const surahPickerOptions = chapters.map((c) => ({
    id: c.id,
    nameSimple: formatSurahTitleWithTransliteration({
      nameSimple: c.nameSimple,
      translatedName: c.translatedName?.name,
    }),
  }));

  const label = formatSurahTitleWithTransliteration({
    nameSimple: chapter.nameSimple,
    translatedName: chapter.translatedName?.name,
  });

  return (
    <div className="w-full min-w-0">
      <KhalafMushafKey />

      <nav
        className="mx-auto mb-8 flex w-full flex-wrap items-center justify-between gap-4 px-2"
        aria-label="Khalaf mushaf surah navigation"
        dir="ltr"
      >
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <Link href="/" className="study-link">
            Home
          </Link>
          <Link href="/read" className="study-link">
            Surahs
          </Link>
        </div>

        <KhalafSurahPicker
          surahs={surahPickerOptions}
          currentId={chapter.id}
          routeBase={routeBase}
        />
      </nav>

      <p
        className="mx-auto mb-6 px-2 text-center font-reading text-[12px] text-app-muted tabular-nums"
        aria-live="polite"
      >
        <span className="text-app-text">{label}</span>
        <span className="mx-1 text-app-muted">·</span>
        Quran pages {lo}–{hi}
        <span className="ml-1 opacity-80">({stripes.length} stripes)</span>
      </p>

      {anyStatic ? (
        <p
          className="mx-auto mb-6 max-w-prose px-2 text-center font-reading text-[12px] text-amber-800/95 dark:text-amber-200/90"
          role="status"
        >
          Some stripes could not load live word positions from Quran.com — those pages used cached
          lines without Khalaf colouring (try again later).
        </p>
      ) : null}

      <div className="mushaf-stack mx-auto flex w-full flex-col gap-12 pb-12">
        {stripes.map((row) =>
          row.linesHtml ? (
            <MushafPage
              key={row.page}
              linesHtml={row.linesHtml}
              pageNumber={row.page}
            />
          ) : (
            <p
              key={row.page}
              className="rounded-lg border border-app-border px-4 py-6 text-center text-sm text-app-muted"
            >
              Missing line dataset for Quran page {row.page}. Run{" "}
              <code className="rounded bg-app-card-elevated px-1 font-mono text-[11px]">
                npm run gen:mushaf
              </code>
              .
            </p>
          )
        )}
      </div>

      <p className="mx-auto mt-4 w-full max-w-prose px-4 text-center font-reading text-[12px] leading-relaxed text-app-muted">
        Native Madīnah 15-line text with Khalaf callouts from{" "}
        <code className="rounded bg-app-card-elevated px-1 font-mono text-[10px]">
          data/khalaf-an-hamzah-overrides.json
        </code>{" "}
        where Quran.com serves word positions live.
      </p>
    </div>
  );
}
