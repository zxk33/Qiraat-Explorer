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
import { toEasternArabicNumerals } from "@/lib/eastern-arabic-numerals";
import { sanitizeArabicDisplay } from "@/lib/sanitize-arabic-display";
import { getStaticMushafPageLines } from "@/src/data/mushaf/registry";

export type KhalafMushafLinesResult =
  | { linesHtml: readonly string[]; source: "live" }
  | { linesHtml: readonly string[]; source: "static" }
  | { linesHtml: null; source: "missing" };

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Local Khalaf markup only — strip risky patterns before `dangerouslySetInnerHTML`. */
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

function tokenToHtml(token: MushafLineToken): string {
  if (token.ayahEndVerseNumber != null) {
    const inner = `\u06DD${toEasternArabicNumerals(String(token.ayahEndVerseNumber))}`;
    return escapeHtml(inner);
  }
  const rawText = sanitizeArabicDisplay(token.text);
  const safeText = escapeHtml(rawText);
  const lookup = overrideLookupKey(token.wordKey);
  const o = lookup ? getKhalafWordOverride(lookup) : null;
  if (!o) return safeText;

  const html = o.khalafHtml?.trim();
  if (html) return sanitizeOverrideHtml(html);

  const cls = khalafCategoryClass(o.category);
  const inner = o.khalafText
    ? escapeHtml(sanitizeArabicDisplay(o.khalafText))
    : safeText;
  return `<span class="${cls}">${inner}</span>`;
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

function lineTokensToHtmlLine(tokens: MushafLineToken[]): string {
  return mushafDistributedRowHtml(tokens.map(tokenToHtml));
}

function plainLineToDistributedHtml(line: string): string {
  const t = line.trim();
  if (!t) return "";
  const parts = t.split(/\s+/).map((p) => escapeHtml(sanitizeArabicDisplay(p)));
  return mushafDistributedRowHtml(parts);
}

export async function getKhalafMushafLinesHtml(
  pageNum: number
): Promise<KhalafMushafLinesResult> {
  try {
    const verses = await fetchAllVersesByPageFromQuranCom(pageNum);
    const { lineTokens } = buildMushafLinesAndTokensFromVerses(verses);
    return {
      linesHtml: lineTokens.map(lineTokensToHtmlLine),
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
