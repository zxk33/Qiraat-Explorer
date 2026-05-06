"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/app/components/theme-toggle";

const nav = [
  { href: "/read", label: "Read", match: (p: string) => p === "/read" || p.startsWith("/read/") },
  { href: "/slow-read", label: "Slow Read", match: (p: string) => p.startsWith("/slow-read") },
  { href: "/emotional-tafsir", label: "Guided", match: (p: string) => p.startsWith("/emotional-tafsir") },
  { href: "/focus", label: "Focus", match: (p: string) => p.startsWith("/focus") },
  { href: "/reflect", label: "Reflect", match: (p: string) => p.startsWith("/reflect") },
];

export function MinimalHeader() {
  const pathname = usePathname() || "/";

  return (
    <header className="sticky top-0 z-40 shrink-0 border-b border-app-border bg-[color-mix(in_oklab,var(--background)_92%,transparent)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-6 px-4 sm:px-6">
        <Link
          href="/"
          className="font-semibold tracking-tight text-app-text hover:text-app-accent sm:min-w-[10rem]"
        >
          Qurʼān Reader
        </Link>
        <nav
          aria-label="Main"
          className="flex flex-1 justify-center gap-2 text-[14px] font-medium sm:justify-end sm:gap-2 sm:pr-4"
        >
          {nav.map((item) => {
            const active = item.match(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  active
                    ? "inline-flex min-h-9 items-center rounded-full border border-app-accent/35 bg-app-accent-muted px-3.5 text-app-text"
                    : "inline-flex min-h-9 items-center rounded-full border border-transparent px-3.5 text-app-muted transition hover:border-app-border hover:bg-app-card hover:text-app-text"
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="shrink-0">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
