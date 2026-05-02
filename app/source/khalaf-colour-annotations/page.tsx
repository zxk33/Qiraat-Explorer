import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Khalaf colour annotations — source",
  description:
    "Source listing for data/qiraat/khalafColourAnnotations.ts (Khalaf ʿan Ḥamzah study colours).",
};

export default function KhalafAnnotationsSourcePage() {
  const filePath = path.join(
    process.cwd(),
    "data/qiraat/khalafColourAnnotations.ts"
  );
  const source = fs.readFileSync(filePath, "utf8");

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <p className="mb-6 font-mono text-[10px] uppercase tracking-wider text-app-muted">
        <Link href="/read/1" className="text-app-accent hover:underline">
          ← Study
        </Link>
      </p>
      <h1 className="font-display text-2xl text-app-text sm:text-3xl">
        Khalaf colour annotations
      </h1>
      <p className="mt-2 text-sm text-app-muted">
        Public copy of{" "}
        <code className="rounded bg-app-card px-1 font-mono text-xs">
          data/qiraat/khalafColourAnnotations.ts
        </code>
        .
      </p>
      <pre
        className="mt-8 overflow-x-auto rounded-xl border border-[color:var(--app-border)] bg-app-card-elevated/50 p-4 text-left font-mono text-[11px] leading-relaxed text-app-text sm:text-xs"
        dir="ltr"
        lang="en"
      >
        {source}
      </pre>
    </main>
  );
}
