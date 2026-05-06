"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  MADINAH_MAX_PAGE,
  MADINAH_MIN_PAGE,
} from "@/src/data/mushaf/madinah/index";

function clampPrintedPage(raw: unknown): number {
  const s = typeof raw === "string" ? raw : "";
  const n = parseInt(s, 10);
  if (!Number.isFinite(n)) return MADINAH_MIN_PAGE;
  return Math.min(MADINAH_MAX_PAGE, Math.max(MADINAH_MIN_PAGE, n));
}

function hrefWithPage(
  pathname: string,
  searchParams: URLSearchParams,
  nextPrinted: number
) {
  const p = new URLSearchParams(searchParams.toString());
  p.set("mode", "mushaf");
  p.set("mushafPage", String(nextPrinted));
  const q = p.toString();
  return q ? `${pathname}?${q}` : pathname;
}

export function MushafPrintedNav() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const page = clampPrintedPage(searchParams.get("mushafPage"));

  const canPrev = page > MADINAH_MIN_PAGE;
  const canNext = page < MADINAH_MAX_PAGE;

  const prevHref = hrefWithPage(pathname, searchParams, page - 1);
  const nextHref = hrefWithPage(pathname, searchParams, page + 1);
  const navBtnStyle = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "34px",
    padding: "0.45rem 0.85rem",
    borderRadius: "999px",
    border: "1px solid var(--app-border)",
    background: "var(--app-card)",
    fontSize: "13px",
    color: "var(--app-text-secondary)",
    textDecoration: "none",
    whiteSpace: "nowrap" as const,
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "0.75rem",
        flexWrap: "wrap",
      }}
    >
      {canPrev ? (
        <Link
          href={prevHref}
          scroll={false}
          style={navBtnStyle}
        >
          ← Previous
        </Link>
      ) : (
        <span style={{ ...navBtnStyle, opacity: 0.35 }}>← Previous</span>
      )}

      <p className="font-mono text-[13px] tabular-nums text-app-text">{page}</p>

      {canNext ? (
        <Link
          href={nextHref}
          scroll={false}
          style={navBtnStyle}
        >
          Next →
        </Link>
      ) : (
        <span style={{ ...navBtnStyle, opacity: 0.35 }}>Next →</span>
      )}
    </div>
  );
}
