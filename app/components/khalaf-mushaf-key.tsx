const SCRIBD_MUSHAF =
  "https://www.scribd.com/doc/234660666/Mushaf-Riwaayah-Khalaf-An-Hamzah";

export function KhalafMushafKey() {
  return (
    <div
      className="mb-4 rounded-xl border border-slate-600/60 bg-app-card-elevated/60 px-3 py-3 text-left sm:mb-5 sm:px-4"
      dir="ltr"
    >
      <p className="text-[11px] font-semibold uppercase tracking-wider text-app-muted">
        Khalaf ʿan Ḥamzah — key
      </p>
      <p className="mt-2 text-[11px] leading-relaxed text-app-muted sm:text-xs">
        Colours follow the usual colour-mushaf legend (Sakt, Imālah, differences from Ḥafs ʿan
        ʿĀṣim, Ishmām, Idghām ṣaghīr, etc.), as in references such as{" "}
        <a
          href={SCRIBD_MUSHAF}
          target="_blank"
          rel="noopener noreferrer"
          className="text-app-accent underline decoration-app-accent/40 underline-offset-2 hover:decoration-app-accent"
        >
          Mushaf Riwaayah Khalaf An Hamzah (Scribd)
        </a>
        . This view renders Qurʾān text with Madīnah line breaks; highlighted words come from{" "}
        <code className="rounded bg-slate-800/80 px-1 py-0.5 font-mono text-[10px] text-app-text">
          data/khalaf-an-hamzah-overrides.json
        </code>
        . Expand entries to match your printed mushaf.
      </p>
      <ul className="mt-3 grid gap-2 text-[10px] text-app-muted sm:grid-cols-2 sm:text-[11px]">
        <li className="flex items-center gap-2">
          <span
            className="inline-block h-2.5 w-2.5 shrink-0 rounded-sm bg-pink-400"
            aria-hidden
          />
          <span>
            <strong className="text-app-text">Pink</strong> — word differs from
            Ḥafs
          </span>
        </li>
        <li className="flex items-center gap-2">
          <span
            className="inline-block h-2.5 w-2.5 shrink-0 rounded-sm bg-red-500"
            aria-hidden
          />
          <span>
            <strong className="text-app-text">Red</strong> — Imālah
          </span>
        </li>
        <li className="flex items-center gap-2">
          <span
            className="inline-block h-2.5 w-2.5 shrink-0 rounded-sm bg-sky-400"
            aria-hidden
          />
          <span>
            <strong className="text-app-text">Sky</strong> — Sakt
          </span>
        </li>
        <li className="flex items-center gap-2">
          <span
            className="inline-block h-2.5 w-2.5 shrink-0 rounded-sm bg-blue-500"
            aria-hidden
          />
          <span>
            <strong className="text-app-text">Blue</strong> — Ishmām
          </span>
        </li>
        <li className="flex items-center gap-2">
          <span
            className="inline-block h-2.5 w-2.5 shrink-0 rounded-sm bg-orange-400"
            aria-hidden
          />
          <span>
            <strong className="text-app-text">Orange</strong> — Idghām ṣaghīr
          </span>
        </li>
      </ul>
    </div>
  );
}
