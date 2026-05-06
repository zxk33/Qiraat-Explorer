import Link from "next/link";
import { FocusPageClient } from "@/app/components/focus-page-client";
import type { FocusType } from "@/src/lib/focus-storage";

function normalizeType(raw: string | undefined): FocusType | null {
  if (
    raw === "reading" ||
    raw === "listening" ||
    raw === "memorising" ||
    raw === "reflection"
  ) {
    return raw;
  }
  return null;
}

export default async function FocusPage({
  searchParams,
}: {
  searchParams: Promise<{ autostart?: string }>;
}) {
  const sp = await searchParams;
  const autoStartType = normalizeType(sp.autostart);

  return (
    <main>
      <nav className="mx-auto max-w-[900px] px-5 pt-10 text-[13px] text-app-muted md:px-8">
        <Link href="/" className="transition hover:text-app-accent">
          Home
        </Link>
        <span className="mx-2 opacity-35" aria-hidden>
          /
        </span>
        <span className="text-app-text">Focus</span>
      </nav>
      <FocusPageClient autoStartType={autoStartType} />
    </main>
  );
}
