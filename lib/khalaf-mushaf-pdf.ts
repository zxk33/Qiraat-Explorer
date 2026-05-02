/** Reserved filename for optional local/dev scripts only — not used by the HTML mushaf UI. */
export const KHALAF_MUSHAF_FILENAME = "khalaf-an-hamzah-mushaf.pdf";

export const KHALAF_MUSHAF_PUBLIC_PATH = `/pdfs/${KHALAF_MUSHAF_FILENAME}`;

export function getKhalafMushafPdfSource(): string {
  const u = process.env.NEXT_PUBLIC_KHALAF_MUSHAF_PDF_URL?.trim();
  return u?.length ? u : KHALAF_MUSHAF_PUBLIC_PATH;
}
