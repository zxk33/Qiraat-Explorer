#!/usr/bin/env node
/**
 * Downloads the Internet Archive Mushaf Khalaf an Hamza (PDM scan) into
 * public/pdfs/khalaf-an-hamzah-mushaf.pdf
 *
 * Item: https://archive.org/details/20201025_20201025_0144
 */
import { createWriteStream } from "node:fs";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";
import { Readable } from "node:stream";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dest = join(__dirname, "../public/pdfs/khalaf-an-hamzah-mushaf.pdf");
const filename =
  "المصحف الشريف برواية خلف عن حمزة بطريقة الشاطبية.pdf";
const url = `https://archive.org/download/20201025_20201025_0144/${encodeURIComponent(filename)}`;

await mkdir(dirname(dest), { recursive: true });
console.error("Fetching", url.slice(0, 80), "...");
const res = await fetch(url, { redirect: "follow" });
if (!res.ok) {
  console.error(res.status, res.statusText);
  process.exit(1);
}
await pipeline(Readable.fromWeb(res.body), createWriteStream(dest));
console.error("Wrote", dest);
