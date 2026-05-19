"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ThemeToggle } from "@/app/components/theme-toggle";

const nav = [
  {
    href: "/read",
    label: "Read a Surah",
    shortLabel: "Read",
    match: (p: string) => p === "/read" || p.startsWith("/read/"),
  },
  {
    href: "/slow-read",
    label: "Practice an Ayah",
    match: (p: string) => p.startsWith("/slow-read"),
  },
  {
    href: "/emotional-tafsir",
    label: "Find an Ayah by Feeling",
    match: (p: string) => p.startsWith("/emotional-tafsir"),
  },
  {
    href: "/focus",
    label: "Recitation Focus Timer",
    match: (p: string) => p.startsWith("/focus"),
  },
  {
    href: "/reflect",
    label: "Reflection Journal",
    shortLabel: "Reflect",
    match: (p: string) => p.startsWith("/reflect"),
  },
  {
    href: "/connect",
    label: "Quran.Foundation Account",
    match: (p: string) => p.startsWith("/connect"),
  },
];

export function MinimalHeader() {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 shrink-0 border-b border-app-border bg-[color-mix(in_oklab,var(--background)_92%,transparent)] backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1120px] items-center gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="shrink-0 font-semibold tracking-tight text-app-text hover:text-app-accent"
        >
          Ayah Lantern
        </Link>
        <nav aria-label="Main" className="flex min-w-0 flex-1 items-center justify-end">
          <div className="relative">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={open}
              onClick={() => setOpen((value) => !value)}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-app-border bg-app-card px-4 text-[13px] font-medium text-app-text shadow-sm transition hover:border-[color-mix(in_oklab,var(--app-accent)_45%,var(--app-border))]"
            >
              <span>{open ? "Close menu" : "Explore menu"}</span>
            </button>
            {open ? (
              <div
                role="menu"
                className="absolute right-0 top-12 w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-app-border bg-app-card-elevated p-2 shadow-[0_18px_48px_rgba(0,0,0,0.28)]"
              >
                <p className="px-3 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-app-muted">
                  Explore
                </p>
                {nav.map((item) => {
                  const active = item.match(pathname);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      role="menuitem"
                      onClick={() => setOpen(false)}
                      className={
                        active
                          ? "block rounded-xl bg-app-accent px-3 py-3 text-[14px] font-medium text-slate-950"
                          : "block rounded-xl px-3 py-3 text-[14px] font-medium text-app-text transition hover:bg-[color-mix(in_oklab,var(--app-accent)_12%,transparent)]"
                      }
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            ) : null}
          </div>
        </nav>
        <div className="shrink-0">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
