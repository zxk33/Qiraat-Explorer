import { SurahIndexClient } from "@/app/components/surah-index-client";
import { loadChaptersList } from "@/lib/server-quran-data";
import { formatSurahTitleWithTransliteration } from "@/lib/surah-title";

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
    label: formatSurahTitleWithTransliteration({
      nameSimple: c.nameSimple,
      translatedName: c.translatedName?.name,
    }),
  }));

  return (
    <main className="mx-auto w-full max-w-[720px] px-4 pb-20 pt-8 sm:px-6 md:pt-12">
      <header className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-[12px] font-medium text-app-muted tabular-nums">
            {chapters.length} surahs · 30 juz
          </p>
          <h1 className="font-reading text-[2rem] font-semibold tracking-tight text-app-text">
            Browse the Qurʼān
          </h1>
        </div>
      </header>

      <SurahIndexClient chapters={rows} />
    </main>
  );
}
