import Link from "next/link";
import { loadChaptersList } from "@/lib/server-quran-data";
import { sanitizeArabicDisplay } from "@/lib/sanitize-arabic-display";

type ChapterSummary = {
  id: number;
  nameSimple?: string;
  nameArabic?: string;
};

async function getChapters(): Promise<{ chapters: ChapterSummary[] }> {
  try {
    const rows = await loadChaptersList();
    return {
      chapters: rows.map((c) => ({
        id: c.id,
        nameSimple: c.nameSimple,
        nameArabic: c.nameArabic,
      })),
    };
  } catch {
    return { chapters: [] };
  }
}

export default async function HomePage() {
  const data = await getChapters();
  const chapters = data.chapters ?? [];
  const first = chapters[0];
  const second = chapters[Math.min(1, chapters.length - 1)] ?? first;

  return (
    <main className="mx-auto max-w-[var(--study-max)] px-6 py-16 md:py-28">
      <header className="mb-24 text-center">
        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-app-accent">
          Qira’āt study
        </p>
        <h1 className="mt-4 text-balance font-medium text-[clamp(2rem,4.5vw,2.85rem)] leading-tight tracking-tight">
          Qurʾān reading, calmly
        </h1>
        <p className="font-reading mx-auto mt-8 max-w-md text-[0.9765rem] leading-7 text-app-muted md:text-[1.03rem]">
          Open the mushaf layout, dwell in translation alongside the Arabic,
          invite tafsir and reflection—and listen to full surahs when your heart
          is ready.
        </p>
      </header>

      <ul className="mx-auto max-w-xl space-y-3 border-y border-app-border py-14">
        <li>
          <Link
            href={first ? `/read/${first.id}` : "/read"}
            className="group flex items-baseline justify-between gap-6 rounded-md py-5 transition-colors hover:bg-app-card-elevated/40"
          >
            <span className="study-link shrink-0 text-app-muted opacity-70 group-hover:opacity-100">
              Continue
            </span>
            <span className="text-right font-reading text-[0.9575rem] text-app-text group-hover:text-app-accent">
              {first?.nameSimple ?? "Surah list"}
            </span>
          </Link>
        </li>
        <li>
          <Link
            href={
              second ? `/read/${second.id}?view=translation` : "/read"
            }
            className="group flex items-baseline justify-between gap-6 rounded-md py-5 transition-colors hover:bg-app-card-elevated/40"
          >
            <span className="study-link shrink-0 text-app-muted opacity-70 group-hover:opacity-100">
              Verse-by-verse
            </span>
            <span className="text-right text-app-text group-hover:text-app-accent">
              {second?.nameSimple ?? "Any surah"}
            </span>
          </Link>
        </li>
        <li>
          <Link
            href="/read"
            className="group flex items-baseline justify-between gap-6 rounded-md py-5 transition-colors hover:bg-app-card-elevated/40"
          >
            <span className="study-link shrink-0 opacity-70 group-hover:opacity-100">
              Browse
            </span>
            <span className="text-right font-mono text-[10px] uppercase tracking-[0.2em] text-app-muted">
              Al-Fātiḥah → Al-Nās
            </span>
          </Link>
        </li>
        <li>
          <Link
            href="/compare"
            className="group flex items-baseline justify-between gap-6 rounded-md py-5 transition-colors hover:bg-app-card-elevated/40"
          >
            <span className="study-link shrink-0 opacity-70 group-hover:opacity-100">
              Compare
            </span>
            <span className="text-right font-reading text-[0.9575rem] text-app-muted group-hover:text-app-accent">
              Ḥafṣ beside Warš
            </span>
          </Link>
        </li>
        <li>
          <Link
            href="/khalaf-mushaf"
            className="group flex items-baseline justify-between gap-6 rounded-md py-5 transition-colors hover:bg-app-card-elevated/40"
          >
            <span className="study-link shrink-0 opacity-70 group-hover:opacity-100">
              Khalaf
            </span>
            <span className="text-right text-[0.9575rem] text-app-muted group-hover:text-app-accent">
              Page PDF · ʿan Ḥamzah
            </span>
          </Link>
        </li>
      </ul>

      {first?.nameArabic ? (
        <p
          className="arabic-display-title mt-24 text-center text-sm text-app-muted opacity-55"
          dir="rtl"
        >
          {sanitizeArabicDisplay(first.nameArabic)}
        </p>
      ) : null}
    </main>
  );
}
