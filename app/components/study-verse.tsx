"use client";

import Link from "next/link";
import {
  usePathname,
  useSearchParams,
} from "next/navigation";
import { AyahEndMedallion } from "@/app/components/ayah-end-medallion";
import { VerseInsightPanel } from "@/app/components/verse-insight-panel";
import { SURAH_AUDIO_PLAY_EVENT } from "@/app/components/surah-audio-player";
import type { TranslationVerseRow } from "@/lib/server-quran-data";
import { verseArabicForDisplay } from "@/lib/verse-arabic-display";
import ArabicWord from "@/src/components/arabic-word";
import KhalafColouredAyah from "@/src/components/khalaf-coloured-ayah";

const wordMeanings: Record<string, string> = {
  الله: "Allah",
  اللَّهُ: "Allah",
  الَّذِي: "The One who",
  خَلَقَ: "created",
  السَّمَاوَاتِ: "the heavens",
  وَ: "and",
  الْأَرْضَ: "the earth",
  الذي: "The One who",
  خلق: "created",
  السماوات: "the heavens",
  الارض: "the earth",
};

function splitWords(text: string) {
  return text.split(" ");
}

function normalizeArabicWord(word: string) {
  return word
    .replace(/[ۖۗۘۙۚۛۜ۝۞]/g, "")
    .replace(/[،؛؟!,.:"'()\[\]{}]/g, "")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/ـ/g, "")
    .trim();
}

function ListenControl() {
  return (
    <button
      type="button"
      onClick={() =>
        window.dispatchEvent(new CustomEvent(SURAH_AUDIO_PLAY_EVENT))
      }
      className="study-link"
    >
      Listen
    </button>
  );
}

function CompareReadingLink({ pathname }: { pathname: string }) {
  const searchParams = useSearchParams();
  const p = new URLSearchParams(searchParams.toString());
  p.set("compare", "1");
  if (!p.get("view")) p.set("view", "translation");
  return (
    <Link href={`${pathname}?${p}`} scroll={false} className="study-link">
      Compare readings
    </Link>
  );
}

export function StudyVerseShell({
  verse,
  translationDisplay,
}: {
  verse: TranslationVerseRow;
  translationDisplay: string;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const surah = Number.parseInt(verse.verseKey.split(":")[0] ?? "0", 10);
  const khalafColourMode =
    surah === 1 ||
    (surah === 2 && verse.verseNumber >= 1 && verse.verseNumber <= 5) ||
    searchParams.get("kc") === "1";
  const arabic = verseArabicForDisplay(verse);
  const textForKhalafAyah = verse.textUthmani?.trim() || arabic;

  return (
    <article className="group/study study-verse border-t border-app-border py-12 first:border-t-0 first:pt-0 sm:py-14">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-baseline sm:justify-between">
        <span className="font-mono text-[10px] tracking-[0.2em] text-app-muted uppercase">
          {verse.verseKey}
        </span>
        <div className="flex flex-wrap justify-start gap-x-5 gap-y-2 opacity-80 transition-opacity sm:justify-end sm:opacity-0 sm:group-hover/study:opacity-100">
          <ListenControl />
          <CompareReadingLink pathname={pathname} />
        </div>
      </div>

      <div
        dir="rtl"
        lang="ar"
        className={
          khalafColourMode
            ? "mb-10 text-app-text"
            : "arabic-text mb-10 text-[1.65rem] font-normal leading-[2.05] tracking-wide text-app-text sm:text-[1.95rem]"
        }
      >
        {khalafColourMode ? (
          <span className="inline-block text-right">
            <KhalafColouredAyah
              verseKey={verse.verseKey}
              text={textForKhalafAyah}
            />
            <AyahEndMedallion verseNumber={verse.verseNumber} />
          </span>
        ) : (
          <>
            <span className="text-right">
              {splitWords(arabic).map((word, i) => (
                <ArabicWord
                  key={`${verse.id}-${i}`}
                  word={word}
                  meaning={
                    wordMeanings[word] ??
                    wordMeanings[normalizeArabicWord(word)]
                  }
                />
              ))}
            </span>
            <AyahEndMedallion verseNumber={verse.verseNumber} />
          </>
        )}
      </div>

      <p className="font-reading mb-12 max-w-prose text-base leading-relaxed text-app-muted sm:text-[1.0625rem]">
        {translationDisplay || "No translation available."}
      </p>

      <VerseInsightPanel
        verseKey={verse.verseKey}
        arabicText={arabic}
        translationText={translationDisplay}
      />
    </article>
  );
}
