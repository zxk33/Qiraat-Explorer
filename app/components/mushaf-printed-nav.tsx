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

  const nextPage = page >= MADINAH_MAX_PAGE ? MADINAH_MIN_PAGE : page + 1;
  const nextHref = hrefWithPage(pathname, searchParams, nextPage);
  const lastHref = hrefWithPage(pathname, searchParams, MADINAH_MAX_PAGE);
  const navStyle = {
    position: "fixed" as const,
    zIndex: 40,
    left: "max(0.85rem, env(safe-area-inset-left, 0px))",
    right: "max(0.85rem, env(safe-area-inset-right, 0px))",
    bottom: "max(0.85rem, env(safe-area-inset-bottom, 0px))",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "0.35rem",
    width: "min(calc(100% - 1.7rem), 620px)",
    marginInline: "auto",
    padding: "0.35rem",
    border: "1px solid var(--app-border)",
    borderRadius: "8px",
    background: "color-mix(in oklab, var(--app-card) 90%, transparent)",
    boxShadow: "0 18px 48px rgba(0, 0, 0, 0.24)",
    backdropFilter: "blur(18px)",
  };
  const pageLabelStyle = {
    minHeight: "44px",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    paddingInline: "0.8rem",
    borderRadius: "6px",
    color: "var(--app-text-secondary)",
    fontSize: "12px",
    fontWeight: 650,
    textAlign: "center" as const,
    whiteSpace: "nowrap" as const,
  };
  const buttonStyle = {
    minHeight: "44px",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: "118px",
    borderRadius: "6px",
    fontSize: "13px",
    fontWeight: 700,
    textDecoration: "none",
    whiteSpace: "nowrap" as const,
    border: "1px solid color-mix(in oklab, var(--app-accent) 34%, var(--app-border))",
    background: "color-mix(in oklab, var(--app-accent) 12%, var(--app-card))",
    color: "var(--app-text)",
  };

  return (
    <nav
      className="mushaf-page-nav"
      aria-label="Mushaf page navigation"
      style={navStyle}
    >
      <Link
        href={lastHref}
        scroll={false}
        className="mushaf-page-nav-button"
        aria-label="Last printed page"
        style={buttonStyle}
      >
        Last page
      </Link>

      <p
        className="mushaf-page-nav-count"
        aria-live="polite"
        style={{ ...pageLabelStyle, margin: 0 }}
      >
        Page {page} of {MADINAH_MAX_PAGE}
      </p>

      <Link
        href={nextHref}
        scroll={false}
        className="mushaf-page-nav-button mushaf-page-nav-button-primary"
        aria-label={
          page >= MADINAH_MAX_PAGE
            ? "Next printed page, wraps to first page"
            : "Next printed page"
        }
        style={buttonStyle}
      >
        Next page
      </Link>
    </nav>
  );
}
