import {
  fetchAllVersesByPageFromQuranCom,
  type ChapterPayload,
} from "@/lib/quran-com-public";
import { normalizeMushafPagesFromChapter } from "@/lib/surah-mushaf-page-fallback";
import {
  buildMushafLinesAndTokensFromVerses,
  type MushafLineToken,
} from "@/lib/mushaf-lines";
import { getKhalafWordOverride, khalafCategoryClass } from "@/lib/khalaf-an-hamzah";
import { getWarshWordOverride, warshCategoryClass } from "@/lib/warsh";
import { toEasternArabicNumerals } from "@/lib/eastern-arabic-numerals";
import { sanitizeArabicDisplay } from "@/lib/sanitize-arabic-display";
import { getStaticMushafPageLines } from "@/src/data/mushaf/registry";

export type AnnotatedMushafLinesResult =
  | { linesHtml: readonly string[]; source: "live" }
  | { linesHtml: readonly string[]; source: "static" }
  | { linesHtml: null; source: "missing" };

export type KhalafMushafLinesResult = AnnotatedMushafLinesResult;

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Local qirāʾah markup only — strip risky patterns before `dangerouslySetInnerHTML`. */
function sanitizeOverrideHtml(html: string): string {
  return html
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<\/script/gi, "")
    .replace(/\son\w+\s*=/gi, " data-removed=")
    .replace(/javascript:/gi, "blocked:");
}

function overrideLookupKey(wordKey: string): string | null {
  if (/ayah-end|synthetic-ayah-end/i.test(wordKey)) return null;
  if (/^\d+:\d+:\d+$/.test(wordKey)) return wordKey;
  return null;
}

function tokenToHtml(
  token: MushafLineToken,
  riwayah: "khalaf" | "warsh"
): string {
  if (token.ayahEndVerseNumber != null) {
    const inner = toEasternArabicNumerals(String(token.ayahEndVerseNumber));
    return `<span class="annotated-ayah-medallion" aria-label="آية ${escapeHtml(
      inner
    )}">${escapeHtml(inner)}</span>`;
  }
  const rawText = sanitizeArabicDisplay(token.text);
  const safeText = escapeHtml(rawText);
  const lookup = overrideLookupKey(token.wordKey);
  if (!lookup) return safeText;

  if (riwayah === "khalaf") {
    const o = getKhalafWordOverride(lookup);
    if (!o) return safeText;
    const html = o.khalafHtml?.trim();
    if (html) return sanitizeOverrideHtml(html);
    const inner = o.khalafText
      ? escapeHtml(sanitizeArabicDisplay(o.khalafText))
      : safeText;
    return `<span class="${khalafCategoryClass(o.category)}">${inner}</span>`;
  }

  const o = getWarshWordOverride(lookup);
  if (!o) return safeText;
  const html = o.warshHtml?.trim();
  if (html) return sanitizeOverrideHtml(html);
  const inner = o.warshText
    ? escapeHtml(sanitizeArabicDisplay(o.warshText))
    : safeText;
  return `<span class="${warshCategoryClass(o.category)}">${inner}</span>`;
}

/** Mirrors `MushafPage`: flex gutters between token fragments for full mushaf width. */
function mushafDistributedRowHtml(fragmentHtmlParts: readonly string[]): string {
  const parts = fragmentHtmlParts.filter((p) => p.length > 0);
  if (parts.length === 0) return "";
  if (parts.length === 1) {
    return (
      `<span class="mushaf-line-token">${parts[0]}</span>` +
      `<span class="mushaf-line-gutter" aria-hidden="true"></span>`
    );
  }
  let out = `<span class="mushaf-line-token">${parts[0]}</span>`;
  for (let i = 1; i < parts.length; i++) {
    out +=
      `<span class="mushaf-line-gutter" aria-hidden="true"></span>` +
      `<span class="mushaf-line-token">${parts[i]}</span>`;
  }
  return out;
}

function lineTokensToHtmlLine(
  tokens: MushafLineToken[],
  riwayah: "khalaf" | "warsh"
): string {
  return mushafDistributedRowHtml(tokens.map((token) => tokenToHtml(token, riwayah)));
}

function plainLineToDistributedHtml(line: string): string {
  const t = line.trim();
  if (!t) return "";
  const parts = t.split(/\s+/).map((p) => escapeHtml(sanitizeArabicDisplay(p)));
  return mushafDistributedRowHtml(parts);
}

async function getAnnotatedMushafLinesHtml(
  pageNum: number,
  riwayah: "khalaf" | "warsh"
): Promise<AnnotatedMushafLinesResult> {
  try {
    const verses = await fetchAllVersesByPageFromQuranCom(pageNum);
    const { lineTokens } = buildMushafLinesAndTokensFromVerses(verses);
    return {
      linesHtml: lineTokens.map((tokens) => lineTokensToHtmlLine(tokens, riwayah)),
      source: "live",
    };
  } catch {
    const staticLines = getStaticMushafPageLines(pageNum);
    if (!staticLines) {
      return { linesHtml: null, source: "missing" };
    }
    const linesHtml = staticLines.map((line) => plainLineToDistributedHtml(line));
    return { linesHtml, source: "static" };
  }
}

export async function getKhalafMushafLinesHtml(
  pageNum: number
): Promise<KhalafMushafLinesResult> {
  return getAnnotatedMushafLinesHtml(pageNum, "khalaf");
}

export async function getWarshMushafLinesHtml(
  pageNum: number
): Promise<AnnotatedMushafLinesResult> {
  return getAnnotatedMushafLinesHtml(pageNum, "warsh");
}

/** One mushaf stripe row keyed by Quran page inside a surah. */
export type KhalafSurahStripeRow = {
  page: number;
} & KhalafMushafLinesResult;

/** Batched parallelism so `/khalaf-mushaf` does not swamp api.quran.com. */
const KHALAF_PAGE_FETCH_BATCH = 6;

/** All Madīnah-layout pages spanning one surah, in order — for vertical scrolling. */
export async function loadKhalafMushafForSurahChapter(
  chapter: Pick<ChapterPayload, "id" | "pages">
): Promise<KhalafSurahStripeRow[]> {
  const [lo, hi] = normalizeMushafPagesFromChapter(chapter.id, chapter.pages);
  const pageNums: number[] = [];
  for (let p = lo; p <= hi; p++) pageNums.push(p);

  const rows: KhalafSurahStripeRow[] = [];
  for (let i = 0; i < pageNums.length; i += KHALAF_PAGE_FETCH_BATCH) {
    const slice = pageNums.slice(i, i + KHALAF_PAGE_FETCH_BATCH);
    const batch = await Promise.all(
      slice.map(async (page) => {
        const r = await getKhalafMushafLinesHtml(page);
        return { page, ...r };
      })
    );
    rows.push(...batch);
  }
  return rows;
}
