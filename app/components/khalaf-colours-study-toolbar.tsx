"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import KhalafColourLegend from "@/src/components/khalaf-colour-legend";

export function KhalafColoursStudyToolbar() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const on = searchParams.get("kc") === "1";

  function setKhalafColours(next: boolean) {
    const p = new URLSearchParams(searchParams.toString());
    if (next) {
      p.set("kc", "1");
      if (p.get("view") !== "translation") p.set("view", "translation");
    } else {
      p.delete("kc");
    }
    const qs = p.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  return (
    <section
      aria-label="Khalaf colour annotations"
      className="mb-10 rounded-xl border border-[color:var(--app-border)] bg-app-card-elevated/40 px-4 py-4 text-left sm:px-5"
      dir="ltr"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-wider text-app-muted">
            Khalaf annotation
          </p>
          <p className="mt-1 max-w-xl text-sm text-app-text">
            Curated markers from your Khalaf ʿan Ḥamzah reference mushaf — study (translation)
            view only; mushaf stripes stay uninterrupted.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setKhalafColours(!on)}
          className={`shrink-0 rounded-full border px-4 py-2 text-[11px] font-medium uppercase tracking-wide transition ${
            on
              ? "border-[color:var(--accent-border)] bg-app-accent-muted text-app-accent"
              : "border-[color:var(--app-border)] text-app-muted hover:border-app-accent/40 hover:text-app-text"
          }`}
          aria-pressed={on}
        >
          Khalaf colours {on ? "on" : "off"}
        </button>
      </div>
      {on ? (
        <div className="mt-4 space-y-3 border-t border-[color:var(--app-border)] pt-4">
          <KhalafColourLegend />
          <p className="text-[11px] leading-relaxed text-app-muted">
            Colour annotations are being added progressively from the Khalaf ʿan Ḥamzah reference.
            Only words listed in the dataset are tinted; all other words stay the default colour.
          </p>
        </div>
      ) : (
        <p className="mt-3 text-[11px] text-app-muted">
          Enable to show word-level colours from the annotation dataset (
          <code className="rounded bg-app-card px-1 font-mono text-[10px]">
            data/qiraat/khalafColourAnnotations.ts
          </code>
          ).{" "}
          <Link
            href="/"
            className="font-medium text-app-accent underline decoration-app-accent/50 underline-offset-2 hover:decoration-app-accent"
          >
            Home
          </Link>
        </p>
      )}
    </section>
  );
}
