import { kfgqpcUthmani } from "@/app/fonts";

type MushafPageProps = {
  /** Exactly 15 items (blank lines may be empty strings or whitespace). */
  lines?: readonly string[];
  /** Pre-built HTML fragments per line (Khalaf overrides, sanitized server-side). */
  linesHtml?: readonly string[];
  /** Global Quran mushaf page (1–604), for anchors / labels */
  pageNumber?: number;
};

function arabicWordsForMushafLine(line: string): string[] {
  const t = line.trim();
  if (!t.length) return [];
  return t.split(/\s+/);
}

/**
 * One printed Madinah-style mushaf sheet: fifteen Arabic lines spread edge-to-edge with flex
 * gutters between words (`mushaf-line-distribute`).
 */
export function MushafPage({ lines, linesHtml, pageNumber }: MushafPageProps) {
  const useHtml = linesHtml != null;
  if (!useHtml && lines == null) {
    throw new Error("MushafPage: pass `lines` or `linesHtml`");
  }
  const fifteen = [...(useHtml ? linesHtml! : lines!)];
  while (fifteen.length < 15) fifteen.push("");
  const rows = fifteen.slice(0, 15);

  return (
    <div
      id={
        pageNumber != null ? `mushaf-print-page-${pageNumber}` : undefined
      }
      className="mushaf-page-wrapper scroll-mt-28"
    >
      <div className="mushaf-container">
        <div
          className={`mushaf-print-shell ${kfgqpcUthmani.variable}`}
        >
          {pageNumber != null ? (
            <p
              className="mx-auto mb-4 text-center font-mono text-[10px] text-black/55"
              dir="ltr"
              lang="en"
              aria-hidden
            >
              {pageNumber}
            </p>
          ) : null}
          <div className="mushaf-page" dir="rtl" lang="ar">
            {rows.map((line, index) => {
              const trimmed = line.trim();
              const blankClass = trimmed.length === 0 ? " mushaf-line-blank" : "";
              const keyBase = `${useHtml ? "h" : "t"}-${index}`;
              const distributeClass =
                trimmed.length > 0 ? " mushaf-line-distribute" : "";
              if (!useHtml) {
                const parts = arabicWordsForMushafLine(line);
                if (parts.length === 0) {
                  return (
                    <div
                      className={`mushaf-line${blankClass}`}
                      dir="rtl"
                      lang="ar"
                      key={keyBase}
                    >
                      {"\u00a0"}
                    </div>
                  );
                }
                if (parts.length === 1) {
                  return (
                    <div
                      className={`mushaf-line${blankClass}${distributeClass}`}
                      dir="rtl"
                      lang="ar"
                      key={keyBase}
                    >
                      <span className="mushaf-line-token">{parts[0]}</span>
                      <span className="mushaf-line-gutter" aria-hidden />
                    </div>
                  );
                }
                return (
                  <div
                    className={`mushaf-line${blankClass}${distributeClass}`}
                    dir="rtl"
                    lang="ar"
                    key={keyBase}
                  >
                    {parts.flatMap((w, wi) =>
                      wi === 0
                        ? [
                            <span key={`t-${wi}`} className="mushaf-line-token">
                              {w}
                            </span>,
                          ]
                        : [
                            <span
                              key={`g-${wi}`}
                              className="mushaf-line-gutter"
                              aria-hidden
                            />,
                            <span key={`t-${wi}`} className="mushaf-line-token">
                              {w}
                            </span>,
                          ]
                    )}
                  </div>
                );
              }
              if (trimmed.length === 0) {
                return (
                  <div
                    className={`mushaf-line${blankClass}`}
                    dir="rtl"
                    lang="ar"
                    key={keyBase}
                  >
                    {"\u00a0"}
                  </div>
                );
              }
              return (
                <div
                  className={`mushaf-line${blankClass}${distributeClass}`}
                  dir="rtl"
                  lang="ar"
                  key={keyBase}
                  dangerouslySetInnerHTML={{ __html: line }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
