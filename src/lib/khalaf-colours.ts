import {
  khalafColourAnnotations,
  type KhalafAnnotationCategory,
  type KhalafColourAnnotation,
} from "@/data/qiraat/khalafColourAnnotations";

function normaliseArabic(text: string) {
  return text
    .replace(/[۝۞﴿﴾٭]/g, "")
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/[ـ]/g, "")
    .trim();
}

export function getAnnotationsForVerse(verseKey: string) {
  return khalafColourAnnotations.filter((item) => item.verseKey === verseKey);
}

export function getAnnotationForWord({
  verseKey,
  wordText,
  wordIndex,
}: {
  verseKey: string;
  wordText: string;
  wordIndex: number;
}): KhalafColourAnnotation | undefined {
  const annotations = getAnnotationsForVerse(verseKey);

  const exactIndexMatch = annotations.find(
    (item) =>
      item.wordIndex === wordIndex &&
      normaliseArabic(item.wordText) === normaliseArabic(wordText)
  );

  if (exactIndexMatch) return exactIndexMatch;

  return annotations.find(
    (item) =>
      item.wordIndex === undefined &&
      normaliseArabic(item.wordText) === normaliseArabic(wordText)
  );
}

export function getKhalafColourClass(category?: KhalafAnnotationCategory) {
  switch (category) {
    case "hafsDifference":
      return "text-pink-600";
    case "idgham":
      return "text-blue-700";
    case "imalah":
      return "text-red-600";
    case "sakt":
      return "text-cyan-600";
    case "sadAsZay":
      return "text-orange-500";
    case "other":
      return "text-purple-600";
    default:
      return "";
  }
}
