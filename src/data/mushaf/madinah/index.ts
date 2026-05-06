import { mushafPage1, mushafPage1ShortLineIndexes } from "@/src/data/mushaf/madinah/page-1";
import { mushafPage2, mushafPage2ShortLineIndexes } from "@/src/data/mushaf/madinah/page-2";
import { getStaticMushafPageLines } from "@/src/data/mushaf/registry";

export type MadinahMushafPagePayload = {
  lines: readonly string[];
  /** 0-based line indices → `.short` centred line */
  shortLineIndexes: ReadonlySet<number>;
};

const MANUAL_PAGE_OVERRIDES: Record<number, MadinahMushafPagePayload> = {
  1: {
    lines: [...mushafPage1],
    shortLineIndexes: mushafPage1ShortLineIndexes,
  },
  2: {
    lines: [...mushafPage2],
    shortLineIndexes: mushafPage2ShortLineIndexes,
  },
};

export const MADINAH_MIN_PAGE = 1;
export const MADINAH_MAX_PAGE = 604;

const EMPTY_SHORT_LINE_INDEXES: ReadonlySet<number> = new Set();

/**
 * Full Madinah mushaf page lines:
 * - Pages with manual overrides (currently 1–2) use curated rows/short-line hints.
 * - All other pages come from the static 15-line dataset (`generated.json`).
 */
export function getMadinahMushafPage(
  mushafPrintedPageNumber: number
): MadinahMushafPagePayload | null {
  if (
    !Number.isInteger(mushafPrintedPageNumber) ||
    mushafPrintedPageNumber < MADINAH_MIN_PAGE ||
    mushafPrintedPageNumber > MADINAH_MAX_PAGE
  ) {
    return null;
  }

  const manual = MANUAL_PAGE_OVERRIDES[mushafPrintedPageNumber];
  if (manual) return manual;

  const lines = getStaticMushafPageLines(mushafPrintedPageNumber);
  if (!lines) return null;
  return {
    lines,
    shortLineIndexes: EMPTY_SHORT_LINE_INDEXES,
  };
}
