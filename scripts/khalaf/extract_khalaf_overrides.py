#!/usr/bin/env python3
"""
Extract Khalaf colour marks from public/pdfs/khalaf-an-hamzah-mushaf.pdf and map them to
Quran.com word keys (chapter:verse:position) using the same page layout as the app.

Requires: pip install pymupdf
Usage:
  python scripts/khalaf/extract_khalaf_overrides.py --pages 1-3
  python scripts/khalaf/extract_khalaf_overrides.py
"""

from __future__ import annotations

import argparse
import json
import math
import subprocess
import sys
from collections import defaultdict
from pathlib import Path

import fitz  # pymupdf

ROOT = Path(__file__).resolve().parents[2]
PDF_PATH = ROOT / "public/pdfs/khalaf-an-hamzah-mushaf.pdf"
OUT_PATH = ROOT / "data/khalaf-an-hamzah/auto-from-pdf.json"
CACHE_DIR = ROOT / "data/khalaf-cache/pages"

# PDF RGB -> KhalafCategory (see app/components/khalaf-mushaf-key.tsx)
COLOR_CATEGORY: dict[int, str] = {
    0xFF00FF: "diff_hafs",
    0xFF6500: "idgham_saghir",
    0x00CCFF: "sakt",
    0x33CCCC: "sakt",
    0x0000FF: "ishmam",
    0x008000: "diff_hafs",
}

JUNK_TOKENS = {"®", "〈", "〉", "(", ")", "7"}


def fetch_page_json(page_num: int) -> dict:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    cache_file = CACHE_DIR / f"{page_num}.json"
    if cache_file.exists():
        return json.loads(cache_file.read_text(encoding="utf-8"))
    url = f"https://api.quran.com/api/v4/verses/by_page/{page_num}?words=true&per_page=50"
    raw = subprocess.check_output(
        ["curl", "-sS", url],
        text=True,
    )
    data = json.loads(raw)
    cache_file.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    return data


def api_words_by_line(data: dict) -> dict[int, list[str]]:
    by_line: dict[int, list[str]] = defaultdict(list)
    for v in data.get("verses", []):
        vk = v["verse_key"]
        for w in v.get("words", []):
            if w.get("char_type_name") != "word":
                continue
            by_line[w["line_number"]].append(f"{vk}:{w['position']}")
    return dict(by_line)


def build_layout(page: fitz.Page, data: dict) -> dict[str, dict]:
    """Map word_key -> {center, bbox} using proportional alignment (Madinah line model)."""
    words = page.get_text("words")
    body: list[dict] = []
    for w in words:
        x0, y0, x1, y1, text = w[:5]
        yc = (y0 + y1) / 2
        if 200 < yc < 650:
            body.append(
                {
                    "bbox": (x0, y0, x1, y1),
                    "yc": yc,
                    "xc": (x0 + x1) / 2,
                    "text": text,
                }
            )
    if not body:
        return {}
    body.sort(key=lambda t: t["yc"])
    lines_tokens: list[list[dict]] = []
    cur = [body[0]]
    for t in body[1:]:
        if abs(t["yc"] - cur[-1]["yc"]) < 8:
            cur.append(t)
        else:
            lines_tokens.append(cur)
            cur = [t]
    lines_tokens.append(cur)

    pdf_lines: list[list[dict]] = []
    for cl in lines_tokens:
        toks = [t for t in cl if t["text"].strip() not in JUNK_TOKENS]
        toks.sort(key=lambda t: -t["xc"])
        pdf_lines.append(toks)

    api_by_line = api_words_by_line(data)
    layout: dict[str, dict] = {}
    for i, ln in enumerate(range(2, 2 + len(pdf_lines))):
        keys = api_by_line.get(ln)
        if not keys:
            continue
        ptoks = pdf_lines[i]
        n, m = len(keys), len(ptoks)
        if n == 0 or m == 0:
            continue
        for j, key in enumerate(keys):
            lo = math.floor(j * m / n)
            hi = math.ceil((j + 1) * m / n)
            hi = max(hi, lo + 1)
            assign = ptoks[lo:hi]
            x0 = min(t["bbox"][0] for t in assign)
            y0 = min(t["bbox"][1] for t in assign) - 12
            x1 = max(t["bbox"][2] for t in assign)
            y1 = max(t["bbox"][3] for t in assign) + 12
            cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
            layout[key] = {"bbox": (x0, y0, x1, y1), "center": (cx, cy)}
    return layout


def iter_colored_spans(page: fitz.Page):
    d = page.get_text("dict")
    for b in d.get("blocks", []):
        if b.get("type") != 0:
            continue
        for line in b.get("lines", []):
            for span in line.get("spans", []):
                c = span.get("color", 0)
                if c in (0, 0xFFFFFF):
                    continue
                if c == 0xFF0000:
                    x0, y0, x1, y1 = span["bbox"]
                    if (y0 + y1) / 2 < 75:
                        continue
                if c == 0x0000FF:
                    x0, y0, x1, y1 = span["bbox"]
                    if (y0 + y1) / 2 > 715:
                        continue
                if c not in COLOR_CATEGORY:
                    continue
                x0, y0, x1, y1 = span["bbox"]
                cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
                yield c, cx, cy


def nearest_word(layout: dict[str, dict], cx: float, cy: float, max_dist: float = 85.0):
    best_k = None
    best_d = 1e9
    for k, v in layout.items():
        px, py = v["center"]
        d = math.hypot(cx - px, cy - py)
        if d < best_d:
            best_d = d
            best_k = k
    if best_k is None or best_d > max_dist:
        return None, best_d
    return best_k, best_d


def parse_pages_arg(spec: str, total_pages: int) -> list[int]:
    if "-" in spec:
        a, b = spec.split("-", 1)
        lo, hi = int(a), int(b)
        return list(range(max(1, lo), min(total_pages, hi) + 1))
    return [int(spec)]


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument(
        "--pages",
        default="1-604",
        help='Page range, e.g. "1-604" or single page "3"',
    )
    ap.add_argument("--pdf", type=Path, default=PDF_PATH)
    ap.add_argument("--out", type=Path, default=OUT_PATH)
    ap.add_argument("--max-dist", type=float, default=85.0)
    args = ap.parse_args()

    doc = fitz.open(str(args.pdf))
    total = len(doc)
    pages = parse_pages_arg(args.pages, total)
    out: dict[str, dict] = {}
    skipped_color = 0
    skipped_far = 0

    for pi in pages:
        page = doc[pi - 1]
        data = fetch_page_json(pi)
        layout = build_layout(page, data)
        if not layout:
            continue
        for c, cx, cy in iter_colored_spans(page):
            cat = COLOR_CATEGORY.get(c)
            if not cat:
                skipped_color += 1
                continue
            wk, d = nearest_word(layout, cx, cy, args.max_dist)
            if not wk:
                skipped_far += 1
                continue
            if wk not in out:
                out[wk] = {"category": cat}

    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(
        f"Wrote {len(out)} word keys to {args.out} (skipped_far={skipped_far}, bad_color={skipped_color})"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
