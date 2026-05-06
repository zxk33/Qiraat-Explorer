import { sanitizeArabicDisplay } from "@/lib/sanitize-arabic-display";
import { toEasternArabicNumerals } from "@/lib/eastern-arabic-numerals";

export type MushafPrintedPageProps = {
  lines: readonly string[];
  pageNumber: number;
  /** 0-based indices for `.short` rows (centralised typography). Defaults to empty. */
  shortLineIndexes?: ReadonlySet<number>;
};

/** Fills to exactly fifteen rows—required for stable Madīnah fifteen-line canvases. */
function fifteenLines(rows: readonly string[]): string[] {
  const pad = [...rows];
  while (pad.length < 15) pad.push("");
  return pad.slice(0, 15);
}

export function MushafPrintedPage({
  lines,
  pageNumber,
  shortLineIndexes = new Set(),
}: MushafPrintedPageProps) {
  const fifteen = fifteenLines(lines);
  const arabicPageNumber = toEasternArabicNumerals(String(pageNumber));

  const wrapperStyle = {
    width: "100%",
    minHeight: "calc(100vh - 140px)",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
    background: "#f3f0e8",
    padding: "48px 24px 96px",
    boxSizing: "border-box" as const,
  };

  const pageStyle = {
    width: "min(92vw, 820px)",
    background: "#fffdf8",
    color: "#111",
    padding: "clamp(32px, 5vw, 64px)",
    border: "1px solid #d8d2c4",
    borderRadius: "18px",
    boxShadow: "0 18px 50px rgba(0,0,0,0.08)",
    display: "flex",
    flexDirection: "column" as const,
    boxSizing: "border-box" as const,
    marginInline: "auto",
  };

  const headerStyle = {
    height: "28px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontFamily: "var(--font-kfgqpc-uthmani), var(--font-arabic), serif",
    fontSize: "0.8rem",
    borderBottom: "2px solid #111",
    paddingBottom: "4px",
    flexShrink: 0,
  };

  const linesStyle = {
    display: "flex",
    flexDirection: "column" as const,
    gap: "18px",
    padding: "14px 0 10px",
  };

  const lineStyle = {
    fontFamily:
      'var(--font-kfgqpc-uthmani), var(--font-arabic), "Amiri", "Scheherazade New", serif',
    direction: "rtl" as const,
    unicodeBidi: "isolate" as const,
    textAlign: "right" as const,
    fontSize: "clamp(1.75rem, 3vw, 2.7rem)",
    lineHeight: 1.85,
    letterSpacing: "normal",
    wordSpacing: "normal",
    whiteSpace: "normal" as const,
  };

  const pageNumberStyle = {
    textAlign: "center" as const,
    fontSize: "0.98rem",
    color: "#444",
    paddingTop: "8px",
  };

  return (
    <div className="madinah-mushaf-scope">
      <div className="mushaf-page-wrapper" style={wrapperStyle}>
        <div className="mushaf-page" style={pageStyle}>
          <div className="mushaf-page-header" style={headerStyle} dir="rtl" lang="ar">
            <span>الجزء</span>
            <span>السورة</span>
          </div>

          <div className="mushaf-lines" style={linesStyle}>
            {fifteen.map((raw, index) => {
              const t = raw.trim();
              const isBlank = t.length === 0;
              const isShort = shortLineIndexes.has(index);
              const lineClass =
                `mushaf-line${isShort ? " short" : ""}${
                  isBlank ? " blank" : ""
                }`.trim();
              const display =
                isBlank ? "\u2060" : sanitizeArabicDisplay(raw);
              return (
                <div
                  className={lineClass}
                  dir="rtl"
                  lang="ar"
                  key={index}
                  style={{
                    ...lineStyle,
                    ...(isShort
                      ? { textAlign: "center", textAlignLast: "center" }
                      : null),
                    ...(isBlank
                      ? { textAlign: "center", textAlignLast: "center", color: "transparent" }
                      : null),
                  }}
                >
                  {display}
                </div>
              );
            })}
          </div>

          <div className="mushaf-page-number" style={pageNumberStyle} aria-hidden>
            <span dir="rtl" lang="ar">
              {arabicPageNumber}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
