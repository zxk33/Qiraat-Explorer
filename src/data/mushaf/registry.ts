import generated from "./generated.json";

export const STATIC_MUSHAF_PAGE_COUNT_LINES = 15;

type PagesJson = Record<string, string[]>;

const pages = generated as PagesJson;

/** Quran page numbers (1–604), 15 lines each — from static dataset (Quran.com layout). */
export function getStaticMushafPageLines(page: number): readonly string[] | null {
  if (!Number.isInteger(page) || page < 1 || page > 604) return null;
  const lines = pages[String(page)];
  if (!lines || lines.length !== STATIC_MUSHAF_PAGE_COUNT_LINES) return null;
  return lines;
}
