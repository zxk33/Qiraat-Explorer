/**
 * Downloads Quran.com by_page word layout (lines 1–15) for all 604 Mushaf pages
 * and writes `src/data/mushaf/generated.json`.
 *
 * Usage: `npx --yes tsx scripts/generate-mushaf-pages.ts`
 */

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { toEasternArabicNumerals } from "../lib/eastern-arabic-numerals";
import {
  buildMushafLinesAndTokensFromVerses,
  type MushafLineToken,
  type VerseLike,
} from "../lib/mushaf-lines";
import { sanitizeArabicDisplay } from "../lib/sanitize-arabic-display";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, "../src/data/mushaf/generated.json");

type QuranComWord = {
  position: number;
  line_number: number;
  char_type_name: string;
  text?: string;
  text_uthmani?: string;
  text_indopak?: string;
  text_imlaei?: string;
  verse_key?: string;
};

type QuranComVerse = {
  verse_key: string;
  verse_number: number;
  words?: QuranComWord[];
};

function mapVerse(v: QuranComVerse): VerseLike {
  return {
    verseKey: v.verse_key,
    verseNumber: v.verse_number,
    words: (v.words ?? []).map((w) => ({
      lineNumber: w.line_number,
      position: w.position,
      verseKey: w.verse_key ?? v.verse_key,
      charTypeName: w.char_type_name,
      textUthmani: (w.text_uthmani ?? w.text ?? "").trim(),
      textIndopak: (w.text_indopak ?? "").trim(),
      textImlaei: (w.text_imlaei ?? "").trim(),
    })),
  };
}

async function fetchAllVersesForQuranPage(mushafPage: number): Promise<VerseLike[]> {
  const wordFields =
    "text_uthmani,text_indopak,text_imlaei,verse_key,position,line_number,char_type_name";
  const acc: QuranComVerse[] = [];
  let current = 1;
  for (;;) {
    const url = new URL(`https://api.quran.com/api/v4/verses/by_page/${mushafPage}`);
    url.searchParams.set("words", "true");
    url.searchParams.set("per_page", "50");
    url.searchParams.set("page", String(current));
    url.searchParams.set("word_fields", wordFields);

    const res = await fetch(url.href);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} for mushaf page ${mushafPage} (fetch page ${current})`);
    }

    const data = (await res.json()) as {
      verses?: QuranComVerse[];
      pagination?: {
        next_page?: number | null;
        current_page?: number;
        total_pages?: number;
      };
    };

    acc.push(...(data.verses ?? []));
    const p = data.pagination;
    const total = p?.total_pages ?? 1;
    const next = p?.next_page ?? null;

    if (next != null && (p?.current_page ?? 1) < total) {
      current = next;
    } else {
      break;
    }
  }

  return acc.map(mapVerse);
}

function lineDisplayFromTokens(tokens: MushafLineToken[]): string {
  const chunks: string[] = [];
  for (const t of tokens) {
    if (t.ayahEndVerseNumber != null) {
      chunks.push(
        `\u06DD${toEasternArabicNumerals(String(t.ayahEndVerseNumber))}`
      );
      continue;
    }
    const w = sanitizeArabicDisplay(t.text.trim());
    if (w) chunks.push(w);
  }
  return sanitizeArabicDisplay(chunks.join(" "));
}

async function main() {
  const out: Record<string, string[]> = {};
  let failed = false;

  for (let mushafPage = 1; mushafPage <= 604; mushafPage++) {
    try {
      const verses = await fetchAllVersesForQuranPage(mushafPage);
      const { lineTokens } = buildMushafLinesAndTokensFromVerses(verses);
      const lines = lineTokens.map(lineDisplayFromTokens);
      if (lines.length !== 15) {
        throw new Error(`Expected 15 lines, got ${lines.length}`);
      }
      out[String(mushafPage)] = [...lines];

      if (mushafPage % 50 === 0 || mushafPage <= 3) {
        console.error(`ok page ${mushafPage}/604`);
      }
    } catch (e) {
      failed = true;
      console.error(`FAIL page ${mushafPage}:`, e instanceof Error ? e.message : e);
      break;
    }

    await new Promise((r) => setTimeout(r, 80));
  }

  if (failed) {
    process.exit(1);
    return;
  }

  writeFileSync(OUT, JSON.stringify(out) + "\n", "utf8");
  console.error(`Wrote ${OUT} (${Object.keys(out).length} pages)`);
}

main();
