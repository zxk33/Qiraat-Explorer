import Link from "next/link";
import { EmotionalTafsirClient } from "@/app/components/emotional-tafsir-client";

export default function EmotionalTafsirPage() {
  return (
    <main>
      <nav className="mx-auto max-w-[900px] px-5 pt-10 text-[13px] text-app-muted md:px-8">
        <Link href="/" className="transition hover:text-app-accent">
          Home
        </Link>
        <span className="mx-2 opacity-35" aria-hidden>
          /
        </span>
        <span className="text-app-text">Guided</span>
      </nav>
      <EmotionalTafsirClient />
    </main>
  );
}
