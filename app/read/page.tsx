import Link from "next/link";
import { SurahIndexClient } from "@/app/components/surah-index-client";
import { loadChaptersList } from "@/lib/server-quran-data";

type Chapter = {
  id: number;
  nameSimple: string;
  nameArabic: string;
  versesCount?: number;
  translatedName?: { name?: string };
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
    return rows.map((c) => ({
      id: c.id,
      nameSimple: c.nameSimple,
      nameArabic: c.nameArabic,
      versesCount: c.versesCount,
      translatedName: c.translatedName,
    }));
  } catch {
    return fallbackChapters();
  }
}

export default async function ReadPage() {
  const chapters = await getChapters();
  const rows = chapters.map((c) => ({
    id: c.id,
    nameSimple: c.nameSimple,
    nameArabic: c.nameArabic,
    versesCount: c.versesCount,
    label: c.translatedName?.name?.trim() || c.nameSimple,
  }));

  return (
    <main className="mx-auto max-w-[820px] px-5 pb-20 pt-12 md:px-8 md:pt-16">
      <nav
        aria-label="Breadcrumb"
        className="mb-12 text-[13px] text-app-muted"
      >
        <Link href="/" className="transition hover:text-app-accent">
          Home
        </Link>
        <span className="mx-2 opacity-35" aria-hidden>
          /
        </span>
        <span className="text-app-text">Read</span>
      </nav>

      <header className="mb-12 md:mb-16">
        <h1 className="font-reading text-[1.875rem] font-semibold tracking-tight text-app-text md:text-[2rem]">
          Surahs
        </h1>
        <p className="mt-4 max-w-md text-[15px] leading-7 text-app-muted">
          {chapters.length} chapters. Tap a row to continue reading where you left off—your verses load with optional translation alongside.
        </p>
        <Link
          href="/focus?autostart=reading"
          className="mt-5 inline-flex rounded-full border border-app-border bg-app-card px-4 py-1.5 text-[12px] font-medium text-app-muted transition hover:border-app-accent/45 hover:text-app-accent"
        >
          Start Focus Session
        </Link>
      </header>

      <SurahIndexClient chapters={rows} />
    </main>
  );
}
