import { KhalafNativeMushafView } from "@/app/components/khalaf-native-mushaf-view";
import { fetchChaptersFromQuranComCached } from "@/lib/quran-com-public";

function clampSurah(n: number): number {
  if (!Number.isFinite(n)) return 1;
  return Math.min(114, Math.max(1, Math.floor(n)));
}

export default async function KhalafMushafPage({
  searchParams,
}: {
  searchParams: Promise<{ s?: string }>;
}) {
  const sp = await searchParams;
  const surahId = clampSurah(parseInt(sp.s ?? "1", 10));
  const chapters = await fetchChaptersFromQuranComCached();

  return (
    <div className="min-h-screen pb-[calc(var(--study-float-pad)+env(safe-area-inset-bottom,0px))]">
      <main className="mx-auto w-full max-w-[min(100%,calc(var(--mushaf-page-max)+clamp(32px,6vw,80px)))] px-4 pt-8 text-app-text sm:px-6 md:px-8 md:pt-12 lg:px-10">
        <header className="mb-12 text-center">
          <p className="mb-4 font-mono text-[10px] tracking-[0.22em] text-app-muted uppercase">
            Mushaf Khalaf ʿan Ḥamzah
          </p>
          <h1 className="font-reading text-xl text-app-text sm:text-2xl">
            Colour legend & scrolling surah view
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-app-muted">
            Choose a surah and scroll through its 15-line Madīnah stripes — native text with Khalaf
            highlights, same page bounds as Reading → Mushaf.
          </p>
        </header>

        <KhalafNativeMushafView
          surahId={surahId}
          chapters={chapters}
          routeBase="/khalaf-mushaf"
        />
      </main>
    </div>
  );
}
