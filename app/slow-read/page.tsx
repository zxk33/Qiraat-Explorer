import Link from "next/link";
import { SlowReadClient } from "@/app/components/slow-read-client";
import { loadChaptersList } from "@/lib/server-quran-data";

type ChapterRow = {
  id: number;
  nameSimple: string;
  nameArabic: string;
  versesCount?: number;
  translatedName?: { name?: string };
};

function fallbackChapters(): ChapterRow[] {
  return Array.from({ length: 114 }, (_, i) => ({
    id: i + 1,
    nameSimple: `Surah ${i + 1}`,
    nameArabic: "",
    versesCount: undefined,
    translatedName: { name: `Surah ${i + 1}` },
  }));
}

async function getChapters(): Promise<ChapterRow[]> {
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

export default async function SlowReadPage() {
  const chapters = await getChapters();

  return (
    <main className="mx-auto min-h-[calc(100svh-4rem)] max-w-[760px] px-5 pb-16 pt-10 md:px-8 md:pt-12">
      <nav aria-label="Breadcrumb" className="mb-8 text-[13px] text-app-muted">
        <Link href="/" className="transition hover:text-app-accent">
          Home
        </Link>
        <span className="mx-2 opacity-35" aria-hidden>
          /
        </span>
        <span className="text-app-text">Slow Read</span>
      </nav>
      <SlowReadClient chapters={chapters} />
    </main>
  );
}
