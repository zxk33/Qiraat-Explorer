import { toEasternArabicNumerals } from "@/lib/eastern-arabic-numerals";

/**
 * Inline mushaf-style āyah end marker: Eastern Arabic numeral in a double-ring circle,
 * placed at the end of the āyah (RTL: after the text in DOM, appears on the reading side).
 */
export function AyahEndMedallion({
  verseNumber,
  className = "",
  variant = "default",
}: {
  verseNumber: number;
  className?: string;
  /** `mushaf-inline`: smaller rings for justified mushaf lines */
  variant?: "default" | "mushaf-inline";
}) {
  const eastern = toEasternArabicNumerals(String(verseNumber));

  const frame =
    variant === "mushaf-inline"
      ? "h-[1.45rem] min-h-[1.45rem] w-[1.45rem] min-w-[1.45rem] sm:h-[1.55rem] sm:min-h-[1.55rem] sm:w-[1.55rem] sm:min-w-[1.55rem]"
      : "h-[1.9rem] min-h-[1.9rem] w-[1.9rem] min-w-[1.9rem] sm:h-[2.15rem] sm:min-h-[2.15rem] sm:w-[2.15rem] sm:min-w-[2.15rem]";

  const num =
    variant === "mushaf-inline"
      ? "text-[0.68rem] sm:text-[0.74rem]"
      : "text-[0.82rem] sm:text-[0.95rem]";

  const inset = variant === "mushaf-inline" ? "inset-[3px]" : "inset-[4px]";

  const rootClass =
    variant === "mushaf-inline"
      ? `inline-flex items-center justify-center select-none ${className}`
      : `ms-1 inline-block align-[-0.08em] select-none sm:ms-1.5 ${className}`;

  const digitClass =
    variant === "mushaf-inline"
      ? `mushaf-ayah-digit relative z-10 ${num} font-semibold tabular-nums text-app-accent`
      : `arabic-text relative z-10 ${num} font-semibold tabular-nums leading-none text-app-accent`;

  return (
    <span className={rootClass} aria-label={`Āyah ${verseNumber}`}>
      <span
        className={`relative inline-flex ${frame} items-center justify-center`}
      >
        <span
          className="absolute inset-0 rounded-full border-[2px] border-app-accent/55 shadow-[inset_0_0_0_1px_rgba(34,197,94,0.1)]"
          aria-hidden
        />
        <span
          className={`absolute ${inset} rounded-full border border-app-purple/30`}
          aria-hidden
        />
        <span className={digitClass} dir="rtl" lang="ar">
          {eastern}
        </span>
      </span>
    </span>
  );
}
