import Link from "next/link";

const mainActions = [
  {
    href: "/read/1?mode=mushaf&mushafPage=1",
    label: "Mushaf view",
    note: "Read in the Madinah-style page layout.",
  },
  {
    href: "/read",
    label: "Translation view",
    note: "Browse by surah or juz with translation and audio.",
  },
  {
    href: "/slow-read",
    label: "Ayah practice",
    note: "Slow down with one ayah and word-by-word support.",
  },
];

const quickActions = [
  {
    href: "/emotional-tafsir",
    label: "Guided tafsir",
  },
  {
    href: "/reflect",
    label: "Reflection journal",
  },
  {
    href: "/focus",
    label: "Focus timer",
  },
  {
    href: "/connect",
    label: "Quran.Foundation account",
  },
];

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-[760px] flex-col justify-center px-5 py-12 md:px-8">
      <header className="mx-auto max-w-2xl text-center">
        <p className="mb-5 text-[12px] font-semibold uppercase tracking-[0.18em] text-app-accent">
          Ayah Lantern
        </p>
        <h1 className="text-balance font-reading text-[clamp(2rem,5vw,2.75rem)] font-semibold leading-[1.2] tracking-tight text-app-text">
          Find your way through each āyah.
        </h1>
        <p className="mx-auto mt-6 max-w-md text-[1.05rem] leading-7 text-app-muted">
          A quiet Qurʼān study space for mushaf reading, translation, listening, practice, tafsīr, and reflection.
        </p>
        <div className="mt-10 flex flex-col items-center gap-3">
          <div className="grid w-full max-w-2xl gap-3 sm:grid-cols-3">
            {mainActions.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="group flex min-h-32 flex-col justify-between rounded-2xl border border-app-border bg-app-card px-5 py-4 text-left transition hover:border-[color-mix(in_oklab,var(--app-accent)_45%,var(--app-border))] hover:bg-app-card-elevated"
              >
                <span>
                  <span className="block text-[16px] font-semibold text-app-text group-hover:text-app-accent">
                    {action.label}
                  </span>
                  <span className="mt-2 block text-[13px] leading-5 text-app-muted">
                    {action.note}
                  </span>
                </span>
                <span aria-hidden="true" className="mt-4 text-app-accent">
                  →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </header>

      <details className="group mx-auto mt-8 w-full max-w-md">
        <summary className="mx-auto flex min-h-11 w-fit cursor-pointer list-none items-center justify-center rounded-full border border-app-border px-5 text-[14px] font-medium text-app-muted transition hover:border-[color-mix(in_oklab,var(--app-accent)_45%,var(--app-border))] hover:text-app-text [&::-webkit-details-marker]:hidden">
          More options
        </summary>
        <nav
          aria-label="Home options"
          className="mt-4 grid overflow-hidden rounded-2xl border border-app-border bg-app-card p-2"
        >
          {quickActions.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="flex min-h-11 items-center justify-between rounded-xl px-4 text-[14px] font-medium text-app-text transition hover:bg-app-card-elevated hover:text-app-accent"
            >
              <span>{action.label}</span>
              <span aria-hidden="true" className="text-app-accent">
                →
              </span>
            </Link>
          ))}
        </nav>
      </details>
    </main>
  );
}
