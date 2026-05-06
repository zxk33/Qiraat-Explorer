import { KhalafNativeMushafView } from "@/app/components/khalaf-native-mushaf-view";
import { fetchChaptersFromQuranComCached } from "@/lib/quran-com-public";

function clampSurah(n: number): number {
  if (!Number.isFinite(n)) return 2;
  return Math.min(114, Math.max(1, Math.floor(n)));
}

/** Same renderer as `/khalaf-mushaf`; defaults to Al-Baqarah (s=2). */
export default async function KhalafMushafDebugPage({
  searchParams,
}: {
  searchParams: Promise<{ s?: string }>;
}) {
  const sp = await searchParams;
  const surahId = clampSurah(parseInt(sp.s ?? "2", 10));
  const chapters = await fetchChaptersFromQuranComCached();

  return (
    <div className="min-h-screen bg-[var(--background)] pb-16 pt-10 text-app-text">
      <main className="mx-auto w-full max-w-[min(100%,calc(var(--mushaf-page-max)+clamp(32px,6vw,80px)))] px-4 sm:px-6 md:px-8 lg:px-10">
        <p className="mb-8 text-center font-mono text-[10px] text-app-muted">
          Khalaf mushaf debug — surah {surahId}
        </p>
        <KhalafNativeMushafView
          surahId={surahId}
          chapters={chapters}
          routeBase="/khalaf-mushaf-debug"
        />
      </main>
    </div>
  );
}
