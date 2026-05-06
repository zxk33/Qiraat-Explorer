import Link from "next/link";
import { ReflectionJournalClient } from "@/app/components/reflection-journal-client";

export default function ReflectPage() {
  return (
    <main className="mx-auto max-w-[720px] px-5 py-14 pb-24 md:px-8 md:py-20">
      <nav className="mb-12 text-[13px] text-app-muted">
        <Link href="/" className="transition hover:text-app-accent">
          Home
        </Link>
        <span className="mx-2 opacity-35" aria-hidden>
          /
        </span>
        <span className="text-app-text">Reflect</span>
      </nav>

      <header className="mb-14 md:mb-16">
        <h1 className="font-reading text-[1.85rem] font-semibold tracking-tight text-app-text md:text-[2rem]">
          Reflection journal
        </h1>
        <p className="mt-4 max-w-md text-[15px] leading-7 text-app-muted">
          Notes you save beside a verse gather here—in order, on this device—so reading becomes something you remember long after closing the tab.
        </p>
      </header>

      <ReflectionJournalClient />
    </main>
  );
}
