import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidVerseKey } from "@quranjs/api";
import { fetchTafsirByAyahWithFallback } from "@/lib/qf-content-api";
import { getTafsirResourceId } from "@/lib/tafsir-resource";
import { loadChapterById } from "@/lib/server-quran-data";
import { formatSurahTitleWithTransliteration } from "@/lib/surah-title";

async function getChapterName(chapterId: number): Promise<string | undefined> {
  try {
    const c = await loadChapterById(String(chapterId));
    return formatSurahTitleWithTransliteration({
      nameSimple: c.nameSimple,
      translatedName: c.translatedName?.name,
    });
  } catch {
    return undefined;
  }
}

export default async function TafsirFullPage({
  params,
}: {
  params: Promise<{ verseKey: string }>;
}) {
  const { verseKey: raw } = await params;
  const verseKey = decodeURIComponent(raw);

  if (!isValidVerseKey(verseKey)) {
    notFound();
  }

  const colon = verseKey.indexOf(":");
  const chapterId =
    colon > 0 ? parseInt(verseKey.slice(0, colon), 10) : NaN;
  const verseNum =
    colon > 0 ? parseInt(verseKey.slice(colon + 1), 10) : NaN;

  const [row, surahName] = await Promise.all([
    fetchTafsirByAyahWithFallback(verseKey, getTafsirResourceId()),
    Number.isFinite(chapterId)
      ? getChapterName(chapterId)
      : Promise.resolve(undefined),
  ]);

  if (!row?.text) {
    return (
      <main className="min-h-screen bg-app-bg px-5 py-12 text-app-text sm:px-10">
        <div className="mx-auto max-w-3xl">
          <BackLink chapterId={chapterId} />
          <p className="mt-8 text-app-muted">
            No tafsir is available for {verseKey}.
          </p>
        </div>
      </main>
    );
  }

  const heading =
    surahName && Number.isFinite(verseNum)
      ? `${surahName} · ${verseKey}`
      : `Āyah ${verseKey}`;

  return (
    <main className="min-h-screen bg-app-bg px-5 py-12 text-app-text sm:px-10">
      <div className="mx-auto max-w-3xl">
        <BackLink chapterId={chapterId} />

        <p className="mt-6 text-xs font-medium uppercase tracking-[0.2em] text-app-muted">
          Full tafsir
        </p>
        <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          {heading}
        </h1>
        <p className="mt-2 text-sm text-app-muted">
          {row.resource_name ?? "Tafsir"}
          {row.language_name ? (
            <span className="text-app-text-secondary"> · {row.language_name}</span>
          ) : null}
        </p>

        <article
          className="tafsir-full-body mt-10 max-w-none font-reading text-[0.9575rem] leading-8 text-app-text [&_a]:text-app-accent [&_a]:underline [&_h1]:mb-4 [&_h1]:mt-8 [&_h1]:text-xl [&_h1]:font-semibold [&_h2]:mb-3 [&_h2]:mt-6 [&_h2]:text-lg [&_h2]:font-semibold [&_p]:my-3"
          dangerouslySetInnerHTML={{ __html: row.text }}
        />
      </div>
    </main>
  );
}

function BackLink({ chapterId }: { chapterId: number }) {
  const href = Number.isFinite(chapterId)
    ? `/read/${chapterId}?view=translation`
    : "/read";

  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2 text-sm text-app-muted transition hover:text-app-text"
    >
      <span aria-hidden>←</span>
      Back to surah
    </Link>
  );
}
