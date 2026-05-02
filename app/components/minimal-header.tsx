"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/app/components/theme-toggle";

const nav = [
  { href: "/read", label: "Read" },
  { href: "/compare", label: "Compare" },
  { href: "/khalaf-mushaf", label: "Khalaf Mushaf" },
];

function NavLink({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  const active =
    href === "/read"
      ? pathname === "/read" || pathname.startsWith("/read/")
      : pathname.startsWith(href);
  return (
    <Link
      href={href}
      className={`text-[13px] transition-colors hover:text-app-accent ${
        active ? "text-app-text" : "text-app-muted"
      }`}
    >
      {label}
    </Link>
  );
}

export function MinimalHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-app-border/80 bg-[color-mix(in_oklab,var(--background)_92%,transparent)] backdrop-blur-md">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-2.5 sm:h-12 sm:flex-nowrap sm:py-0 sm:px-6">
        <Link
          href="/"
          className="font-medium tracking-tight text-app-text hover:text-app-accent"
        >
          Qirāʾāt Explorer
        </Link>
        <nav
          aria-label="Main"
          className="order-last flex w-full basis-full items-center justify-center gap-6 sm:order-none sm:flex-1 sm:basis-auto sm:justify-center"
        >
          {nav.map((item) => (
            <NavLink key={item.href} {...item} />
          ))}
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
