"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { QURAN_JUZ_STARTS } from "@/lib/quran-juz";
import { sanitizeArabicDisplay } from "@/lib/sanitize-arabic-display";

export type SurahIndexRow = {
  id: number;
  nameSimple: string;
  nameArabic: string;
  label: string;
  versesCount?: number;
};

type BrowseMode = "surah" | "juz";

function previousVerse(
  chapter: number,
  verse: number,
  chapterVerseCounts: Map<number, number>
) {
  if (verse > 1) return { chapter, verse: verse - 1 };
  const prevChapter = Math.max(1, chapter - 1);
  return {
    chapter: prevChapter,
    verse: chapterVerseCounts.get(prevChapter) ?? 1,
  };
}

function formatVerseRef(chapter: number, verse: number) {
  return `${chapter}:${verse}`;
}

export function SurahIndexClient({ chapters }: { chapters: SurahIndexRow[] }) {
  const [q, setQ] = useState("");
  const [mode, setMode] = useState<BrowseMode>("surah");

  const chapterById = useMemo(
    () => new Map(chapters.map((chapter) => [chapter.id, chapter])),
    [chapters]
  );

  const chapterVerseCounts = useMemo(
    () =>
      new Map(
        chapters.map((chapter) => [
          chapter.id,
          chapter.versesCount ?? (chapter.id === 1 ? 7 : 1),
        ])
      ),
    [chapters]
  );

  const juzRows = useMemo(
    () =>
      QURAN_JUZ_STARTS.map((start, index) => {
        const next = QURAN_JUZ_STARTS[index + 1];
        const end = next
          ? previousVerse(next.chapter, next.verse, chapterVerseCounts)
          : { chapter: 114, verse: chapterVerseCounts.get(114) ?? 6 };
        const startChapter = chapterById.get(start.chapter);
        const endChapter = chapterById.get(end.chapter);
        return {
          ...start,
          href: `/read/${start.chapter}#ayah-${start.chapter}-${start.verse}`,
          startChapterName:
            startChapter?.label || startChapter?.nameSimple || `Surah ${start.chapter}`,
          endChapterName:
            endChapter?.label || endChapter?.nameSimple || `Surah ${end.chapter}`,
          range: `${formatVerseRef(start.chapter, start.verse)} – ${formatVerseRef(
            end.chapter,
            end.verse
          )}`,
        };
      }),
    [chapterById, chapterVerseCounts]
  );

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return chapters;
    return chapters.filter((c) => {
      const numHit = String(c.id) === t || String(c.id).padStart(2, "0") === t;
      return (
        numHit ||
        c.label.toLowerCase().includes(t) ||
        c.nameSimple.toLowerCase().includes(t) ||
        sanitizeArabicDisplay(c.nameArabic || "").includes(t.trim())
      );
    });
  }, [chapters, q]);

  const filteredJuz = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return juzRows;
    return juzRows.filter((juz) => {
      const padded = String(juz.juz).padStart(2, "0");
      return (
        String(juz.juz) === t ||
        padded === t ||
        `juz ${juz.juz}`.includes(t) ||
        juz.range.includes(t) ||
        juz.startChapterName.toLowerCase().includes(t) ||
        juz.endChapterName.toLowerCase().includes(t)
      );
    });
  }, [juzRows, q]);

  const resultCount = mode === "surah" ? filtered.length : filteredJuz.length;

  return (
    <>
      <div className="mb-4 rounded-2xl border border-app-border bg-app-card p-1">
        <div className="grid grid-cols-2 gap-1">
          {[
            { value: "surah" as const, label: "By surah" },
            { value: "juz" as const, label: "By juz" },
          ].map((item) => {
            const active = mode === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setMode(item.value)}
                className={
                  active
                    ? "min-h-11 rounded-xl bg-app-accent px-4 text-[14px] font-semibold text-slate-950"
                    : "min-h-11 rounded-xl px-4 text-[14px] font-medium text-app-muted transition hover:bg-app-card-elevated hover:text-app-text"
                }
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <label className="sticky top-[4.75rem] z-20 mb-4 block bg-[color-mix(in_oklab,var(--background)_92%,transparent)] pb-3 backdrop-blur-md">
        <span className="sr-only">
          Search {mode === "surah" ? "surahs" : "juz"}
        </span>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={mode === "surah" ? "Search surahs" : "Search juz or verse range"}
          className="h-11 w-full rounded-lg border border-transparent bg-app-card-elevated px-4 text-[15px] text-app-text outline-none transition placeholder:text-app-muted focus-visible:border-app-accent/35 focus-visible:ring-1 focus-visible:ring-app-accent/30"
          autoCapitalize="off"
          autoCorrect="off"
        />
      </label>

      {mode === "surah" ? (
        <ol className="mx-auto overflow-hidden rounded-lg border border-app-border bg-app-card">
          {filtered.map((chapter) => (
          <li
            key={chapter.id}
            className="border-b border-app-border last:border-b-0"
          >
            <Link
              href={`/read/${chapter.id}`}
              className="group grid min-h-[72px] grid-cols-[2.35rem_minmax(0,1fr)_auto] items-center gap-3 px-3 py-3 transition hover:bg-app-card-elevated sm:px-4"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-app-card-elevated font-mono text-[12px] tabular-nums text-app-muted">
                {chapter.id}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-reading text-[15px] font-medium text-app-text group-hover:text-app-accent">
                  {chapter.label}
                </span>
                <span className="mt-1 block truncate text-[12px] text-app-muted">
                  {chapter.versesCount != null
                    ? `${chapter.versesCount} verses`
                    : chapter.nameSimple}
                </span>
              </span>
              <span
                className="arabic-display-title max-w-[9rem] truncate text-end text-[1.35rem] text-app-text sm:max-w-[13rem]"
                dir="rtl"
                lang="ar"
              >
                {sanitizeArabicDisplay(chapter.nameArabic || "—")}
              </span>
            </Link>
          </li>
          ))}
        </ol>
      ) : (
        <ol className="mx-auto overflow-hidden rounded-lg border border-app-border bg-app-card">
          {filteredJuz.map((juz) => (
            <li key={juz.juz} className="border-b border-app-border last:border-b-0">
              <Link
                href={juz.href}
                className="group grid min-h-[76px] grid-cols-[3rem_minmax(0,1fr)] items-center gap-3 px-3 py-3 transition hover:bg-app-card-elevated sm:grid-cols-[3rem_minmax(0,1fr)_auto] sm:px-4"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-md bg-app-card-elevated font-mono text-[12px] tabular-nums text-app-muted">
                  {juz.juz}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-reading text-[15px] font-medium text-app-text group-hover:text-app-accent">
                    Juz {juz.juz}
                  </span>
                  <span className="mt-1 block text-[12px] leading-5 text-app-muted">
                    Starts at {juz.startChapterName} {juz.verse}
                  </span>
                </span>
                <span className="col-span-2 font-mono text-[12px] tabular-nums text-app-muted sm:col-span-1">
                  {juz.range}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}

      {resultCount === 0 ? (
        <p className="py-14 text-center text-[14px] text-app-muted">
          No matches. Try another name or number.
        </p>
      ) : null}
    </>
  );
}
