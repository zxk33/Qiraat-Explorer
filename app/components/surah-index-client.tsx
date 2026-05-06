"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { sanitizeArabicDisplay } from "@/lib/sanitize-arabic-display";

export type SurahIndexRow = {
  id: number;
  nameSimple: string;
  nameArabic: string;
  label: string;
  versesCount?: number;
};

export function SurahIndexClient({ chapters }: { chapters: SurahIndexRow[] }) {
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return chapters;
    return chapters.filter((c) => {
      const numHit = String(c.id) === t || String(c.id).padStart(2, "0") === t;
      return (
        numHit ||
        c.label.toLowerCase().includes(t) ||
        c.nameSimple.toLowerCase().includes(t) ||
        sanitizeArabicDisplay(c.nameArabic || "").includes(t.trim())
      );
    });
  }, [chapters, q]);

  return (
    <>
      <label className="mb-8 block">
        <span className="mb-2 block text-[12px] text-app-muted">
          Filter surahs
        </span>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name or number…"
          className="w-full max-w-md rounded-full border border-app-border bg-app-card px-4 py-2.5 text-[14px] text-app-text outline-none transition focus-visible:ring-1 focus-visible:ring-app-accent/40"
          autoCapitalize="off"
          autoCorrect="off"
        />
      </label>

      <div
        className="mb-3 hidden gap-x-4 border-b border-app-border pb-3 text-[10px] font-medium uppercase tracking-wider text-app-muted sm:grid sm:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_auto]"
        aria-hidden
      >
        <span className="w-10">Surah</span>
        <span>Name</span>
        <span className="text-end">Arabic</span>
        <span className="w-14 text-end">Verses</span>
      </div>

      <ol className="mx-auto divide-y divide-[color:var(--app-border)]">
        {filtered.map((chapter) => (
          <li key={chapter.id}>
            <Link
              href={`/read/${chapter.id}`}
              className="group grid grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-2 py-5 text-[14px] sm:gap-x-10 sm:py-5"
            >
              <span className="w-10 font-mono text-[11px] tabular-nums text-app-muted opacity-85 group-hover:opacity-100">
                {String(chapter.id).padStart(2, "0")}
              </span>
              <span className="truncate font-reading text-[0.9575rem] text-app-text group-hover:text-app-accent">
                {chapter.label}
              </span>
              <span
                className="truncate text-end text-[15px] text-app-text sm:text-[15px]"
                dir="rtl"
                lang="ar"
              >
                {sanitizeArabicDisplay(chapter.nameArabic || "—")}
              </span>
              <span className="w-12 shrink-0 text-end font-mono text-[11px] tabular-nums text-app-muted sm:w-14">
                {chapter.versesCount != null ? `${chapter.versesCount}` : "—"}
              </span>
            </Link>
          </li>
        ))}
      </ol>

      {filtered.length === 0 ? (
        <p className="py-14 text-center text-[14px] text-app-muted">
          No matches. Try another name or number.
        </p>
      ) : null}
    </>
  );
}
