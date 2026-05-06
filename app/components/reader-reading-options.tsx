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

  const baseBtnStyle = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "36px",
    padding: "0.55rem 1.1rem",
    borderRadius: "999px",
    border: "1px solid var(--app-border)",
    fontSize: "13px",
    fontWeight: 600,
    lineHeight: 1,
    whiteSpace: "nowrap" as const,
    cursor: "pointer",
    transition: "all 150ms ease",
  };

  const activeBtnStyle = {
    borderColor: "color-mix(in oklab, var(--app-accent) 52%, var(--app-border))",
    background: "var(--app-accent-muted)",
    color: "var(--app-text)",
    boxShadow:
      "0 0 0 1px color-mix(in oklab, var(--app-accent) 26%, transparent)",
  };

  const idleBtnStyle = {
    borderColor: "var(--app-border)",
    background: "var(--app-card)",
    color: "var(--app-text-secondary)",
  };

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "center",
        gap: "0.75rem",
      }}
      role="toolbar"
      aria-label="Reading options"
    >
      <button
        type="button"
        style={{
          ...baseBtnStyle,
          ...(isMushaf ? activeBtnStyle : idleBtnStyle),
        }}
        data-active={isMushaf}
        aria-pressed={isMushaf}
        onClick={onMushaf}
      >
        Mushaf
      </button>
      <button
        type="button"
        style={{
          ...baseBtnStyle,
          ...(!isMushaf ? activeBtnStyle : idleBtnStyle),
        }}
        data-active={!isMushaf}
        aria-pressed={!isMushaf}
        onClick={onStudy}
      >
        Study
      </button>
    </div>
  );
}
