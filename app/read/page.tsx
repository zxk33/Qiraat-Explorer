import Link from "next/link";
import { loadChaptersList } from "@/lib/server-quran-data";
import { sanitizeArabicDisplay } from "@/lib/sanitize-arabic-display";

type Chapter = {
  id: number;
  nameSimple: string;
  nameArabic: string;
  translatedName?: {
    name: string;
    languageName?: string;
  };
};

function fallbackChapters(): Chapter[] {
  return Array.from({ length: 114 }, (_, i) => {
    const id = i + 1;
    return {
      id,
      nameSimple: `Surah ${id}`,
      nameArabic: "",
      translatedName: { name: `Surah ${id}` },
    };
  });
}

async function getChapters(): Promise<Chapter[]> {
  try {
    const rows = await loadChaptersList();
    const chapters: Chapter[] = rows.map((c) => ({
      id: c.id,
      nameSimple: c.nameSimple,
      nameArabic: c.nameArabic,
      translatedName: c.translatedName,
    }));
    return chapters.length > 0 ? chapters : fallbackChapters();
  } catch {
    return fallbackChapters();
  }
}

export default async function ReadPage() {
  const chapters = await getChapters();

  return (
    <main className="mx-auto max-w-[var(--study-max)] px-6 py-14 md:py-20">
      <nav
        aria-label="Breadcrumb"
        className="mb-12 flex gap-2 text-[12px] text-app-muted"
      >
        <Link href="/" className="hover:text-app-accent">
          Home
        </Link>
        <span className="text-app-border">/</span>
        <span className="text-app-text">Read</span>
      </nav>

      <header className="mb-14">
        <h1 className="text-3xl font-medium tracking-tight md:text-[2.125rem]">
          Surahs
        </h1>
        <p className="font-reading mt-4 max-w-prose text-[0.9375rem] leading-7 text-app-muted">
          {chapters.length} chapters. Opening one keeps your place in memory and
          reopens the sticky study bar at the bottom.
        </p>
      </header>

      <ol className="divide-y divide-[color:var(--app-border)] border-t border-[color:var(--app-border)]">
        {chapters.map((chapter) => (
          <li key={chapter.id}>
            <Link
              href={`/read/${chapter.id}`}
              className="group flex flex-col gap-5 py-7 transition-colors sm:flex-row sm:items-center sm:justify-between md:gap-10 md:py-8"
            >
              <span className="font-mono text-[11px] tabular-nums text-app-muted opacity-75 group-hover:opacity-100">
                {String(chapter.id).padStart(2, "0")}
              </span>
              <span className="min-w-[9rem] font-reading text-[0.9785rem] text-app-text group-hover:text-app-accent sm:flex-1 sm:text-[1rem]">
                {chapter.translatedName?.name?.trim() ||
                  chapter.nameSimple ||
                  `Surah ${chapter.id}`}
              </span>
              <span
                className="arabic-text text-right text-[1.375rem] text-app-text sm:max-w-[50%]"
                dir="rtl"
              >
                {sanitizeArabicDisplay(chapter.nameArabic || "سورة")}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </main>
  );
}
