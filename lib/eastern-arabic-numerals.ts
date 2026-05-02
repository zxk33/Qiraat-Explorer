const DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"] as const;

/** Western digits → Arabic–Indic (Eastern Arabic) numerals. */
export function toEasternArabicNumerals(input: string): string {
  return input.replace(/\d/g, (d) => DIGITS[parseInt(d, 10)] ?? d);
}
