import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-[var(--study-max)] px-5 py-16 sm:py-28 md:px-8">
      <header className="mb-20 text-center sm:mb-28">
        <h1 className="text-balance font-reading text-[clamp(2rem,5vw,2.75rem)] font-semibold leading-[1.2] tracking-tight text-app-text">
          Read the Qurʼān with clarity
        </h1>
        <p className="mx-auto mt-6 max-w-md text-[1.05rem] leading-7 text-app-muted">
          A calm space for recitation, translation, tafsīr, and reflection.
        </p>
        <div className="mt-12 flex flex-col items-center gap-5 sm:flex-row sm:justify-center">
          <Link
            href="/read"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-app-accent px-8 py-3 text-[15px] font-medium text-white hover:opacity-92 dark:text-slate-900"
          >
            Start reading
          </Link>
          <Link href="/reflect" className="reader-text-action text-[15px]">
            Reflect on an āyah →
          </Link>
        </div>
      </header>

      <div className="mx-auto grid max-w-4xl gap-6 sm:grid-cols-3 sm:gap-8">
        {[
          {
            title: "Read",
            desc: "Open the Qurʼān reader with clear Arabic.",
            href: "/read",
            cta: "Browse surahs →",
          },
          {
            title: "Tafsīr",
            desc: "Open commentary beneath each verse as you study.",
            href: "/read/1",
            cta: "Begin with Al-Fātiḥah →",
          },
          {
            title: "Reflect",
            desc: "Turn verses into prompts and gentle action.",
            href: "/reflect",
            cta: "Open journal →",
          },
        ].map((c) => (
          <Link
            key={c.title}
            href={c.href}
            className="group rounded-2xl border border-app-border bg-app-card px-6 py-8 transition-colors hover:border-[color-mix(in_oklab,var(--app-accent)_42%,var(--app-border))]"
          >
            <p className="text-[17px] font-semibold tracking-tight text-app-text">
              {c.title}
            </p>
            <p className="mt-3 text-[14px] leading-6 text-app-muted">{c.desc}</p>
            <p className="mt-8 text-[13px] font-medium text-app-accent">
              <span>{c.cta}</span>
            </p>
          </Link>
        ))}
      </div>
    </main>
  );
}
