"use client";

import {
  getAnnotationForWord,
  getKhalafColourClass,
} from "@/src/lib/khalaf-colours";
import { khalafCategoryLabels } from "@/data/qiraat/khalafColourAnnotations";

function splitArabicWords(text: string) {
  return text.split(/\s+/).filter(Boolean);
}

export default function KhalafColouredAyah({
  verseKey,
  text,
}: {
  verseKey: string;
  text: string;
}) {
  const words = splitArabicWords(text);

  return (
    <div dir="rtl" lang="ar" className="khalaf-coloured-ayah">
      {words.map((word, index) => {
        const annotation = getAnnotationForWord({
          verseKey,
          wordText: word,
          wordIndex: index,
        });

        const colourClass = getKhalafColourClass(annotation?.category);

        return (
          <span
            key={`${verseKey}-${index}`}
            className={
              annotation ? `khalaf-word ${colourClass}` : "khalaf-word"
            }
            title={
              annotation
                ? `${khalafCategoryLabels[annotation.category]}${
                    annotation.note ? ` — ${annotation.note}` : ""
                  }`
                : undefined
            }
          >
            {word}
          </span>
        );
      })}
    </div>
  );
}
