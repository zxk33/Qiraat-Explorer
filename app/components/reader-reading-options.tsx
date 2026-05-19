"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

/** Separate controls: Mushaf (printed page) and Study (verse-by-verse). */
export function ReaderReadingOptions() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const isMushaf = searchParams.get("mode") === "mushaf";
  const replace = useCallback(
    (mutate: (p: URLSearchParams) => void) => {
      const p = new URLSearchParams(searchParams.toString());
      mutate(p);
      const qs = p.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const onMushaf = () => {
    replace((p) => {
      p.set("mode", "mushaf");
      if (!p.get("mushafPage")) p.set("mushafPage", "1");
      p.delete("arabicOnly");
    });
  };

  /** Verse-by-verse view with translation enabled by default. */
  const onStudy = () => {
    replace((p) => {
      p.delete("mode");
      p.delete("mushafPage");
      p.delete("arabicOnly");
    });
  };
  const switcherStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(92px, 1fr))",
    width: "min(100%, 280px)",
    gap: "4px",
    padding: "4px",
    border: "1px solid var(--app-border)",
    borderRadius: "8px",
    background: "color-mix(in oklab, var(--app-card) 82%, transparent)",
  };
  const buttonStyle = {
    appearance: "none" as const,
    minHeight: "40px",
    border: 0,
    borderRadius: "6px",
    background: "transparent",
    color: "var(--app-text-secondary)",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: 700,
    lineHeight: 1,
  };
  const activeStyle = {
    background: "var(--app-card-elevated)",
    color: "var(--app-text)",
    boxShadow: "0 1px 8px rgba(0, 0, 0, 0.14)",
  };

  return (
    <div
      className="reader-view-switcher"
      role="toolbar"
      aria-label="Reading options"
      style={switcherStyle}
    >
      <button
        type="button"
        className="reader-view-button"
        data-active={isMushaf}
        aria-pressed={isMushaf}
        onClick={onMushaf}
        style={{ ...buttonStyle, ...(isMushaf ? activeStyle : null) }}
      >
        Mushaf
      </button>
      <button
        type="button"
        className="reader-view-button"
        data-active={!isMushaf}
        aria-pressed={!isMushaf}
        onClick={onStudy}
        style={{ ...buttonStyle, ...(!isMushaf ? activeStyle : null) }}
      >
        Study
      </button>
    </div>
  );
}
