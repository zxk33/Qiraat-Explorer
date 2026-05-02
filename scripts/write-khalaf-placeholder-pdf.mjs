import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

const dir = dirname(fileURLToPath(import.meta.url));
const out = join(dir, "../public/pdfs/khalaf-an-hamzah-mushaf.pdf");

const doc = await PDFDocument.create();
const page = doc.addPage([612, 792]);
const font = await doc.embedFont(StandardFonts.Helvetica);
const gray = rgb(0.18, 0.18, 0.18);
let y = 720;
for (const line of [
  "Qiraat Explorer — Khalaf mushaf placeholder",
  "",
  "This is not the colour mushaf PDF. Replace this file",
  "with your legally obtained khalaf-an-hamzah-mushaf.pdf,",
  "or use NEXT_PUBLIC_KHALAF_MUSHAF_PDF_URL in .env.local.",
  "",
  "Path: public/pdfs/khalaf-an-hamzah-mushaf.pdf",
]) {
  page.drawText(line, { x: 72, y, size: 11, font, color: gray });
  y -= 20;
}

const bytes = await doc.save();
writeFileSync(out, bytes);
console.log("Wrote", out, "(" + bytes.length + " bytes)");
