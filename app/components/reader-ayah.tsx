"use client";

import { AyahEndMedallion } from "@/app/components/ayah-end-medallion";
import { ReaderVersePanels } from "@/app/components/reader-verse-panels";
import type { TranslationVerseRow } from "@/lib/server-quran-data";
import { verseArabicForDisplay } from "@/lib/verse-arabic-display";

export function ReaderAyah({
  verse,
  translationHtml,
  showTranslation,
}: {
  verse: TranslationVerseRow;
  translationHtml: string;
  showTranslation: boolean;
}) {
  const arabic = verseArabicForDisplay(verse);
  const plainTranslation = translationHtml
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  function onPlayVerse() {
    if (typeof window === "undefined") return;
    window.dispatchEvent(
      new CustomEvent("quran-audio-play-verse", {
        detail: { verseKey: verse.verseKey },
      })
    );
  }

  return (
    <section
      data-verse-key={verse.verseKey}
      id={`ayah-${verse.verseKey.replace(":", "-")}`}
      className="ayah-row scroll-mt-24"
    >
      <div className="study-ayah-head">
        <div className="study-ayah-meta" dir="ltr" lang="en">
          <span className="study-ayah-key">{verse.verseKey}</span>
          <button
            type="button"
            className="study-ayah-play-btn"
            onClick={onPlayVerse}
            aria-label={`Play audio for verse ${verse.verseKey}`}
            title="Play verse audio"
          >
            <span aria-hidden>▶</span>
          </button>
        </div>
      </div>

      <div
        dir="rtl"
        lang="ar"
        className="arabic-ayah study-ayah-arabic"
        style={{
          fontSize: "clamp(2.02rem, 2.9vw + 0.45rem, 3.05rem)",
          lineHeight: 1.82,
        }}
      >
        <span>{arabic}</span>
        {"\u2009"}
        <AyahEndMedallion verseNumber={verse.verseNumber} className="align-middle" />
      </div>

      {showTranslation && plainTranslation ? (
        <p className="translation-line study-ayah-translation" dir="ltr" lang="en">
          {plainTranslation}
        </p>
      ) : null}

      <ReaderVersePanels
        verseKey={verse.verseKey}
        arabicText={arabic}
        translationPlain={plainTranslation}
      />
    </section>
  );
}
