import { sanitizeArabicDisplay } from "@/lib/sanitize-arabic-display";
import { toEasternArabicNumerals } from "@/lib/eastern-arabic-numerals";
import type { QcfMushafLine } from "@/lib/quran-com-public";

export type MushafPrintedPageProps = {
  lines: readonly string[];
  pageNumber: number;
  qcfLines?: readonly QcfMushafLine[];
  htmlLines?: readonly string[];
  surahArabicName?: string;
  surahEnglishName?: string;
  showKhalafKey?: boolean;
  showWarshKey?: boolean;
  /** 0-based indices for `.short` rows (centralised typography). Defaults to empty. */
  shortLineIndexes?: ReadonlySet<number>;
};

/** Fills to exactly fifteen rows—required for stable Madīnah fifteen-line canvases. */
function fifteenLines(rows: readonly string[]): string[] {
  const pad = [...rows];
  while (pad.length < 15) pad.push("");
  return pad.slice(0, 15);
}

function nonBlankHtmlLines(rows: readonly string[]): string[] {
  return rows.filter((line) => {
    const t = line.trim();
    return t.length > 0 && t !== "\u2060";
  });
}

export function MushafPrintedPage({
  lines,
  pageNumber,
  qcfLines,
  htmlLines,
  surahArabicName,
  surahEnglishName,
  showKhalafKey = false,
  showWarshKey = false,
  shortLineIndexes = new Set(),
}: MushafPrintedPageProps) {
  const fifteen = fifteenLines(lines);
  const fifteenHtml = htmlLines ? fifteenLines(htmlLines) : null;
  const arabicPageNumber = toEasternArabicNumerals(String(pageNumber));
  const headerSurahArabic = sanitizeArabicDisplay(
    surahArabicName?.trim() || "السورة"
  );
  const headerSurahEnglish = surahEnglishName?.trim();
  const qcfPageNumbers = Array.from(
    new Set(
      (qcfLines ?? [])
        .flatMap((line) => line.tokens)
        .filter((token) => token.font === "qcf")
        .map((token) => token.pageNumber)
    )
  );
  if (qcfLines && qcfPageNumbers.length === 0) qcfPageNumbers.push(pageNumber);
  const qcfFontFamily = (n: number) => `QCF_P${String(n).padStart(3, "0")}`;
  const qcfFontUrl = (n: number) =>
    `https://verses.quran.foundation/fonts/quran/hafs/v2/woff2/p${n}.woff2`;
  const qcfFontFaceCss = qcfPageNumbers
    .map(
      (n) =>
        `@font-face{font-family:'${qcfFontFamily(n)}';src:url('${qcfFontUrl(n)}') format('woff2');font-display:block;}`
    )
    .join("");
  const wrapperStyle = {
    width: "100%",
    minHeight: "calc(100dvh - 9rem)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "var(--mushaf-reader-bg)",
    padding: "clamp(0.75rem, 2vw, 1.25rem) clamp(0.65rem, 2vw, 1.25rem) calc(5.75rem + env(safe-area-inset-bottom, 0px))",
    boxSizing: "border-box" as const,
  };
  const pageStyle = {
    width: "min(100%, 820px, calc((100dvh - 11rem) * 0.68))",
    minWidth: "min(100%, 320px)",
    aspectRatio: "2 / 3",
    background: "var(--mushaf-sheet-inner-bg)",
    color: "var(--mushaf-sheet-text)",
    border: "1px solid var(--mushaf-sheet-border)",
    borderRadius: "8px",
    boxShadow: "0 18px 54px rgba(0, 0, 0, 0.22)",
    padding: "clamp(1rem, 3.4vw, 2.7rem)",
    display: "flex",
    flexDirection: "column" as const,
    boxSizing: "border-box" as const,
  };
  const headerStyle = {
    height: "clamp(1.25rem, 2vw, 1.75rem)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottom: "1.5px solid var(--mushaf-sheet-rule)",
    paddingBottom: "0.3rem",
    color: "var(--mushaf-sheet-muted)",
    fontFamily: "var(--font-quran-com)",
    fontSize: "clamp(0.72rem, 1.45vw, 0.92rem)",
    flexShrink: 0,
  };
  const linesStyle = {
    display: "flex",
    flex: "1 1 auto",
    flexDirection: "column" as const,
    justifyContent: "space-evenly",
    paddingBlock: "clamp(0.35rem, 1.1dvh, 0.9rem)",
    minHeight: 0,
  };
  const lineStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    direction: "rtl" as const,
    unicodeBidi: "isolate" as const,
    textAlign: "center" as const,
    fontFamily: qcfLines && !fifteenHtml ? qcfFontFamily(pageNumber) : "var(--font-quran-com)",
    fontSize: qcfLines && !fifteenHtml
      ? "clamp(1.5rem, min(4.45vw, 3.7dvh), 3.1rem)"
      : "clamp(1.12rem, min(3.1vw, 2.85dvh), 2.35rem)",
    lineHeight: 1.5,
    letterSpacing: "normal",
    wordSpacing: "normal",
    whiteSpace: "nowrap" as const,
    color: "var(--mushaf-sheet-text)",
    minHeight: "1.7em",
  };
  const qcfTokenStyle = (tokenPage: number) => ({
    fontFamily: qcfFontFamily(tokenPage),
    display: "inline-block",
    paddingInline: "0.025em",
  });
  const endTokenStyle = {
    fontFamily: "var(--font-quran-com)",
    display: "inline-block",
    paddingInline: "0.06em",
  };
  const useKhalafFatihaFacsimile = showKhalafKey && pageNumber === 1;
  const useWarshFatihaFacsimile = showWarshKey && pageNumber === 1;
  const useSpecialFatihaFacsimile =
    useKhalafFatihaFacsimile || useWarshFatihaFacsimile;
  const specialFatihaLines = useSpecialFatihaFacsimile
    ? nonBlankHtmlLines(fifteenHtml ?? [])
    : [];
  const specialFatihaPageStyle = {
    ...pageStyle,
    background: "#fff",
    color: "#262626",
    border: "1px solid #e9e4da",
    boxShadow: "0 14px 44px rgba(15, 23, 42, 0.14)",
  };
  const warshScanPageStyle = {
    width: "min(92vw, 620px)",
    minHeight: "min(960px, calc(100dvh - 8.5rem))",
    boxSizing: "border-box" as const,
    border: "clamp(0.55rem, 1.8vw, 1rem) solid #d8d3ca",
    borderRadius: "4px",
    background: "#f7f3ea",
    boxShadow: "0 18px 54px rgba(15, 23, 42, 0.14)",
    color: "#171717",
    padding: "clamp(0.65rem, 2vw, 1.15rem)",
  };
  const warshInnerStyle = {
    minHeight: "calc(min(960px, calc(100dvh - 8.5rem)) - 4rem)",
    display: "flex",
    flexDirection: "column" as const,
    border: "2px solid #d6d0c3",
    background: "#fffdf8",
    padding:
      "clamp(1.1rem, 3.2vw, 2rem) clamp(0.8rem, 3.6vw, 1.8rem) clamp(1.25rem, 3.4vw, 2rem)",
  };
  const warshLineStyle = {
    margin: 0,
    display: "flex",
    alignItems: "baseline",
    justifyContent: "center",
    gap: "clamp(0.28rem, 1.1vw, 0.75rem)",
    direction: "rtl" as const,
    unicodeBidi: "isolate" as const,
    textAlign: "center" as const,
    whiteSpace: "nowrap" as const,
    color: "#171717",
    fontFamily: "var(--font-quran-com)",
    fontSize: "clamp(1.45rem, min(6vw, 4dvh), 3rem)",
    lineHeight: 1.75,
  };
  const warshAyahStyle = {
    display: "inline-flex",
    width: "1.35em",
    height: "1.35em",
    flex: "0 0 auto",
    alignItems: "center",
    justifyContent: "center",
    border: "0.1em solid #2a2a2a",
    borderRadius: "50%",
    background: "#fffdf8",
    color: "#262626",
    fontFamily: "var(--font-quran-com)",
    fontSize: "0.62em",
    fontWeight: 700,
    lineHeight: 1,
    boxShadow: "none",
  };
  const warshMarkStyles = {
    diff: { color: "#171717", fontWeight: 500 },
    naql: { color: "#171717", fontWeight: 500 },
    taqlil: { color: "#171717", fontWeight: 500 },
    madd: { color: "#171717", fontWeight: 500 },
    badal: { color: "#171717", fontWeight: 500 },
    silah: { color: "#171717", fontWeight: 500 },
  };
  const khalafFatihaPageStyle = {
    ...specialFatihaPageStyle,
    width: "min(94vw, 820px)",
    height: "min(980px, calc(100dvh - 7rem))",
    minHeight: "min(820px, calc(100dvh - 7rem))",
    display: "flex",
    flexDirection: "column" as const,
    justifyContent: "space-between",
    overflow: "hidden",
    background: "#fffdf8",
    border: "clamp(0.55rem, 1.8vw, 1rem) solid #d8d3ca",
    borderRadius: "4px",
    padding:
      "clamp(0.9rem, 2.4vw, 1.6rem) clamp(0.8rem, 3.8vw, 2.35rem) clamp(0.75rem, 2vw, 1.15rem)",
  };
  const khalafLinesStyle = {
    width: "100%",
    flex: "1 1 auto",
    minHeight: 0,
    display: "flex",
    flexDirection: "column" as const,
    justifyContent: "space-evenly",
    gap: "clamp(0.08rem, 0.75dvh, 0.55rem)",
    paddingBlock: "clamp(0.45rem, 2.4dvh, 1.65rem)",
    fontFamily: "var(--font-quran-com)",
    color: "#262626",
  };
  const khalafLineStyle = {
    margin: 0,
    display: "flex",
    width: "100%",
    alignItems: "baseline",
    justifyContent: "center",
    flexWrap: "nowrap" as const,
    direction: "rtl" as const,
    unicodeBidi: "isolate" as const,
    textAlign: "center" as const,
    whiteSpace: "nowrap" as const,
    fontFamily: "var(--font-quran-com)",
    fontSize: "clamp(2rem, min(7.2vw, 5.85dvh), 4.25rem)",
    lineHeight: 1.42,
    color: "#262626",
  };
  const khalafBismillahStyle = {
    ...khalafLineStyle,
    fontSize: "clamp(1.82rem, min(6.4vw, 5.15dvh), 3.75rem)",
  };
  const khalafKeyStyle = {
    width: "100%",
    boxSizing: "border-box" as const,
    flexShrink: 0,
    display: "flex",
    flexWrap: "wrap" as const,
    alignItems: "center",
    justifyContent: "center",
    gap: "clamp(0.28rem, 1vw, 0.65rem) clamp(0.55rem, 1.8vw, 1.15rem)",
    border: "2px solid #d6d0c3",
    borderRadius: "999px",
    background: "#fffdf8",
    padding:
      "clamp(0.36rem, 1.1vw, 0.58rem) clamp(0.55rem, 1.9vw, 1.05rem)",
    fontFamily: "var(--font-quran-com)",
    fontSize: "clamp(0.68rem, min(1.55vw, 1.25dvh), 0.9rem)",
    lineHeight: 1.35,
    color: "#262626",
    textAlign: "center" as const,
  };
  const khalafKeyItemStyle = {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.35rem",
    whiteSpace: "nowrap" as const,
  };
  const khalafKeyDotStyle = (background: string) => ({
    display: "inline-block",
    width: "0.58rem",
    height: "0.58rem",
    flex: "0 0 auto",
    borderRadius: "999px",
    background,
  });

  if (useWarshFatihaFacsimile) {
    return (
      <div className="madinah-mushaf-scope">
        <div className="mushaf-page-wrapper" style={wrapperStyle}>
          <div
            className="warsh-fatiha-scan-page"
            style={warshScanPageStyle}
            dir="rtl"
            lang="ar"
          >
            <div className="warsh-fatiha-scan-inner" style={warshInnerStyle}>
              <header
                className="warsh-fatiha-banner"
                style={{
                  display: "grid",
                  gridTemplateColumns: "2.7rem minmax(0, 1fr) 2.7rem",
                  alignItems: "center",
                  gap: "clamp(0.35rem, 1vw, 0.75rem)",
                  minHeight: "3.2rem",
                  border: "2px solid #d6d0c3",
                  background: "#fffdf8",
                  color: "#171717",
                  fontFamily: "var(--font-quran-com)",
                }}
              >
                <span className="warsh-banner-medallion" style={warshAyahStyle}>
                  ٧
                </span>
                <span
                  className="warsh-banner-title"
                  style={{
                    display: "inline-flex",
                    minHeight: "2.2rem",
                    alignItems: "center",
                    justifyContent: "center",
                    borderInline: "1px solid #d6d0c3",
                    background: "#fffdf8",
                    fontSize: "clamp(1.2rem, min(3.4vw, 2.6dvh), 2.1rem)",
                    lineHeight: 1.2,
                  }}
                >
                  سورة الفاتحة
                </span>
                <span className="warsh-banner-medallion" style={warshAyahStyle}>
                  ١
                </span>
              </header>

              <div
                className="warsh-fatiha-scan-lines"
                style={{
                  flex: "1 1 auto",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-evenly",
                  paddingBlock: "clamp(1rem, 3dvh, 2rem) clamp(0.6rem, 2dvh, 1.2rem)",
                  fontFamily: "var(--font-quran-com)",
                }}
              >
                <p className="warsh-scan-line warsh-bismillah" style={warshLineStyle}>
                  <span className="warsh-scan-ayah" style={warshAyahStyle}>١</span>
                  <span>
                    بِسْمِ ٱللَّهِ ٱلرَّحْمَ<span className="warsh-mark-taqlil" style={warshMarkStyles.taqlil}>ـٰ</span>نِ ٱلرَّح<span className="warsh-mark-madd" style={warshMarkStyles.madd}>ِيمِ</span>
                  </span>
                </p>
                <p className="warsh-scan-line" style={warshLineStyle}>
                  <span className="warsh-scan-ayah" style={warshAyahStyle}>٢</span>
                  <span>
                    ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَ<span className="warsh-mark-taqlil" style={warshMarkStyles.taqlil}>ـٰ</span>لَمِينَ ٱلرَّحْمَ<span className="warsh-mark-taqlil" style={warshMarkStyles.taqlil}>ـٰ</span>نِ
                  </span>
                </p>
                <p className="warsh-scan-line" style={warshLineStyle}>
                  <span className="warsh-scan-ayah" style={warshAyahStyle}>٤</span>
                  <span>
                    مَ<span className="warsh-mark-diff" style={warshMarkStyles.diff}>لِ</span>كِ يَوْمِ ٱلدِّينِ
                  </span>
                  <span className="warsh-scan-ayah" style={warshAyahStyle}>٣</span>
                  <span>
                    ٱلرَّح<span className="warsh-mark-madd" style={warshMarkStyles.madd}>ِيمِ</span>
                  </span>
                </p>
                <p className="warsh-scan-line" style={warshLineStyle}>
                  <span className="warsh-scan-ayah" style={warshAyahStyle}>٥</span>
                  <span>
                    إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَع<span className="warsh-mark-madd" style={warshMarkStyles.madd}>ِينُ</span>
                  </span>
                </p>
                <p className="warsh-scan-line" style={warshLineStyle}>
                  <span className="warsh-scan-ayah" style={warshAyahStyle}>٦</span>
                  <span>
                    ٱهْدِنَا ٱل<span className="warsh-mark-diff" style={warshMarkStyles.diff}>صِّ</span>رَٰطَ ٱلْمُسْتَق<span className="warsh-mark-madd" style={warshMarkStyles.madd}>ِيمَ</span>
                  </span>
                </p>
                <p className="warsh-scan-line" style={warshLineStyle}>
                  <span>
                    ٱلَّذِينَ أَنْعَمْتَ عَلَيْه<span className="warsh-mark-silah" style={warshMarkStyles.silah}>ِمْ</span> غَيْرِ ٱلْمَغْضُوبِ
                  </span>
                </p>
                <p className="warsh-scan-line" style={warshLineStyle}>
                  <span className="warsh-scan-ayah" style={warshAyahStyle}>٧</span>
                  <span>
                    عَلَيْهِمْ وَلَا ٱلضَّ<span className="warsh-mark-madd" style={warshMarkStyles.madd}>آلِّينَ</span>
                  </span>
                </p>
              </div>

              <div className="warsh-fatiha-key warsh-fatiha-key-plain" dir="rtl" lang="ar">
                <span>رواية ورش عن نافع</span>
                <span>صفحة تدريبية مبسطة</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (useKhalafFatihaFacsimile) {
    return (
      <div className="madinah-mushaf-scope">
        <div className="mushaf-page-wrapper" style={wrapperStyle}>
          <div
            className="mushaf-page khalaf-fatiha-page khalaf-fatiha-fixed"
            style={khalafFatihaPageStyle}
            dir="rtl"
            lang="ar"
          >
            <header className="khalaf-fatiha-heading">
              <p className="khalaf-fatiha-surah-name">
                <span aria-hidden>۞</span>
                <span>سُورَةُ الْفَاتِحَةِ</span>
                <span aria-hidden>۞</span>
              </p>
              <p className="khalaf-fatiha-meta">مَكِّيَّةٌ وَآيَاتُهَا (٧)</p>
            </header>

            <div className="khalaf-fatiha-lines" style={khalafLinesStyle}>
              <p className="khalaf-fatiha-line" style={khalafBismillahStyle}>
                <span className="annotated-ayah-medallion">١</span>
                <span>بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</span>
              </p>
              <p className="khalaf-fatiha-line" style={khalafLineStyle}>
                <span className="annotated-ayah-medallion">٢</span>
                <span>ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَـٰلَمِينَ</span>
              </p>
              <p className="khalaf-fatiha-line" style={khalafLineStyle}>
                <span className="annotated-ayah-medallion">٣</span>
                <span>ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</span>
                <span className="annotated-ayah-medallion">٤</span>
                <span>مَ<span className="khalaf-mark-imalah" style={{ color: "#c2410c", fontWeight: 800 }}>لِ</span>كِ يَوْمِ ٱلدِّينِ</span>
              </p>
              <p className="khalaf-fatiha-line" style={khalafLineStyle}>
                <span className="annotated-ayah-medallion">٥</span>
                <span>إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ</span>
              </p>
              <p className="khalaf-fatiha-line" style={khalafLineStyle}>
                <span className="annotated-ayah-medallion">٦</span>
                <span>ٱهْدِنَا ٱل<span className="khalaf-mark-idgham" style={{ color: "#ca8a04", fontWeight: 800 }}>صِّ</span>رَٰطَ ٱلْمُسْتَقِيمَ</span>
              </p>
              <p className="khalaf-fatiha-line" style={khalafLineStyle}>
                <span><span className="khalaf-mark-idgham" style={{ color: "#ca8a04", fontWeight: 800 }}>صِ</span>رَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْ<span className="khalaf-mark-diff" style={{ color: "#ff39d5", fontWeight: 800 }}>هُمْ</span></span>
              </p>
              <p className="khalaf-fatiha-line" style={khalafLineStyle}>
                <span className="annotated-ayah-medallion">٧</span>
                <span>غَيْرِ ٱلْمَغْضُوبِ عَلَيْ<span className="khalaf-mark-diff" style={{ color: "#ff39d5", fontWeight: 800 }}>هُمْ</span> وَلَا ٱلضَّآلِّينَ</span>
              </p>
            </div>

            <div
              className="khalaf-fatiha-bottom-key"
              dir="rtl"
              lang="ar"
              style={khalafKeyStyle}
            >
              <span style={khalafKeyItemStyle}>
                <b className="khalaf-key-dot khalaf-key-diff" style={khalafKeyDotStyle("#ff39d5")} />
                الكلمة المخالفة لحفص
              </span>
              <span style={khalafKeyItemStyle}>
                <b className="khalaf-key-dot khalaf-key-idgham" style={khalafKeyDotStyle("#ca8a04")} />
                الإدغام
              </span>
              <span style={khalafKeyItemStyle}>
                <b className="khalaf-key-dot khalaf-key-imalah" style={khalafKeyDotStyle("#c2410c")} />
                الإمالة
              </span>
              <span style={khalafKeyItemStyle}>
                <b className="khalaf-key-dot khalaf-key-sakt" style={khalafKeyDotStyle("#22b8cf")} />
                السكت
              </span>
              <span style={khalafKeyItemStyle}>
                <b className="khalaf-key-dot khalaf-key-ishmam" style={khalafKeyDotStyle("#f97316")} />
                إشمام الصاد صوت الزاي
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (useSpecialFatihaFacsimile) {
    return (
      <div className="madinah-mushaf-scope">
        <div className="mushaf-page-wrapper" style={wrapperStyle}>
          <div
            className="mushaf-page khalaf-fatiha-page"
            style={specialFatihaPageStyle}
            dir="rtl"
            lang="ar"
          >
            <header className="khalaf-fatiha-heading">
              <p className="khalaf-fatiha-surah-name">
                <span aria-hidden>۞</span>
                <span>سُورَةُ الْفَاتِحَةِ</span>
                <span aria-hidden>۞</span>
              </p>
              <p className="khalaf-fatiha-meta">مَكِّيَّةٌ وَآيَاتُهَا (٧)</p>
            </header>

            <div className="khalaf-fatiha-lines">
              {specialFatihaLines.map((row, index) => (
                <p
                  key={index}
                  className="khalaf-fatiha-line"
                  dangerouslySetInnerHTML={{ __html: row }}
                />
              ))}
            </div>

            <div className="khalaf-fatiha-bottom-key" dir="rtl" lang="ar">
              {useWarshFatihaFacsimile ? (
                <>
                  <span>
                    <b className="warsh-key-dot warsh-key-diff" />
                    مخالفة حفص
                  </span>
                  <span>
                    <b className="warsh-key-dot warsh-key-naql" />
                    النقل
                  </span>
                  <span>
                    <b className="warsh-key-dot warsh-key-taqlil" />
                    التقليل
                  </span>
                  <span>
                    <b className="warsh-key-dot warsh-key-madd" />
                    المد
                  </span>
                  <span>
                    <b className="warsh-key-dot warsh-key-badal" />
                    البدل / الصلة
                  </span>
                </>
              ) : (
                <>
                  <span>
                    <b className="khalaf-key-dot khalaf-key-diff" />
                    الكلمة المخالفة لحفص
                  </span>
                  <span>
                    <b className="khalaf-key-dot khalaf-key-idgham" />
                    الإدغام
                  </span>
                  <span>
                    <b className="khalaf-key-dot khalaf-key-imalah" />
                    الإمالة
                  </span>
                  <span>
                    <b className="khalaf-key-dot khalaf-key-sakt" />
                    السكت
                  </span>
                  <span>
                    <b className="khalaf-key-dot khalaf-key-ishmam" />
                    إشمام الصاد صوت الزاي
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="madinah-mushaf-scope">
      {qcfLines ? (
        <style
          dangerouslySetInnerHTML={{
            __html: qcfFontFaceCss,
          }}
        />
      ) : null}
      <div className="mushaf-page-wrapper" style={wrapperStyle}>
        <div className="mushaf-page" style={pageStyle}>
          <div
            className="mushaf-page-header"
            dir="rtl"
            lang="ar"
            style={headerStyle}
          >
            <span>الجزء</span>
            <span
              style={{
                display: "inline-flex",
                minWidth: 0,
                alignItems: "baseline",
                gap: "0.35rem",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              <span>{headerSurahArabic}</span>
              {headerSurahEnglish ? (
                <span
                  dir="ltr"
                  lang="en"
                  style={{
                    fontFamily: "var(--font-inter), sans-serif",
                    fontSize: "0.78em",
                    opacity: 0.82,
                  }}
                >
                  · {headerSurahEnglish}
                </span>
              ) : null}
            </span>
          </div>

          {showKhalafKey || showWarshKey ? (
            <div className="mushaf-khalaf-page-key" dir="rtl" lang="ar">
              {showWarshKey ? (
                <>
                  <p>مفتاح ورش عن نافع</p>
                  <span>
                    <b className="warsh-key-dot warsh-key-diff" /> مخالفة حفص
                  </span>
                  <span>
                    <b className="warsh-key-dot warsh-key-naql" /> النقل
                  </span>
                  <span>
                    <b className="warsh-key-dot warsh-key-taqlil" /> التقليل
                  </span>
                  <span>
                    <b className="warsh-key-dot warsh-key-madd" /> المد
                  </span>
                  <span>
                    <b className="warsh-key-dot warsh-key-badal" /> البدل / الصلة
                  </span>
                </>
              ) : (
                <>
                  <p>Khalaf an Hamzah key</p>
                  <span>
                    <b className="khalaf-key-dot khalaf-key-diff" /> differs from Hafs
                  </span>
                  <span>
                    <b className="khalaf-key-dot khalaf-key-imalah" /> imalah
                  </span>
                  <span>
                    <b className="khalaf-key-dot khalaf-key-idgham" /> idgham
                  </span>
                </>
              )}
            </div>
          ) : null}

          <div className="mushaf-lines" style={linesStyle}>
            {(fifteenHtml ?? qcfLines ?? fifteen).map((row, index) => {
              const raw = typeof row === "string" ? row : "";
              const tokens = typeof row === "string" ? null : row.tokens;
              const t = raw.trim();
              const isBlank = tokens ? tokens.length === 0 : t.length === 0;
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
                      ? {
                          color: "transparent",
                          textAlign: "center",
                          textAlignLast: "center",
                        }
                      : null),
                  }}
                >
                  {tokens
                    ? tokens.map((token) =>
                        token.font === "qcf" ? (
                          <span
                            key={token.key}
                            style={qcfTokenStyle(token.pageNumber)}
                            dangerouslySetInnerHTML={{ __html: token.text }}
                          />
                        ) : (
                          <span key={token.key} style={endTokenStyle}>
                            {token.text}
                          </span>
                        )
                      )
                    : fifteenHtml ? (
                        <span dangerouslySetInnerHTML={{ __html: raw || "\u2060" }} />
                      ) : (
                        display
                      )}
                </div>
              );
            })}
          </div>

          <div
            className="mushaf-page-number"
            aria-hidden
            style={{
              color: "var(--mushaf-sheet-muted)",
              flexShrink: 0,
              fontFamily: "var(--font-quran-com)",
              fontSize: "0.85rem",
              textAlign: "center",
            }}
          >
            <span dir="rtl" lang="ar">
              {arabicPageNumber}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
