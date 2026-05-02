## `khalaf-an-hamzah-mushaf.pdf`

This file is **gitignored** (~165 MB full mushaf). **`/khalaf-mushaf`** now uses site HTML (15-line mushaf), not this PDF; keep the PDF only if you want “open scanned edition” in a new tab.

**Recommended source:** Internet Archive (“Public Domain Mark 1.0”) — Qurʾān mushaf Khalaf ʿan Ḥamzah (Shātibiyyah):

- Overview: https://archive.org/details/20201025_20201025_0144  
- Refetch into this folder: **`npm run pdf:khalaf-archive`**

Alternatively copy any PDF you’re licensed to use to this path (**same filename**), or set **`NEXT_PUBLIC_KHALAF_MUSHAF_PDF_URL`** in `.env.local`.

Tiny dev fallback only: **`npm run pdf:khalaf-placeholder`** (not the colour mushaf).

After adding the file or env var, restart `npm run dev`.
