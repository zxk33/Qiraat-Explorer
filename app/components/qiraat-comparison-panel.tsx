type ComparedReading = {
  label: string;
  arabic: string;
  className: string;
  reflectionPrompt: string;
};

const comparedReadings: ComparedReading[] = [
  {
    label: "Ḥafṣ",
    arabic: "مَٰلِكِ",
    className: "qiraat-phonetic",
    reflectionPrompt: "What does this ayah invite you toward today?",
  },
  {
    label: "Warš",
    arabic: "مَلِكِ",
    className: "qiraat-meaning",
    reflectionPrompt: "How might this wording shift your attentiveness?",
  },
];

export function QiraatComparisonPanel() {
  return (
    <section
      className="mb-14 border-y border-app-border py-12"
      aria-labelledby="compare-heading"
    >
      <h2
        id="compare-heading"
        className="mb-8 text-center font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-app-muted"
      >
        Parallel readings
      </h2>
      <div className="grid gap-10 md:grid-cols-2 md:gap-12">
        {comparedReadings.map((reading) => (
          <article key={reading.label} className="text-center md:text-start">
            <p className="mb-6 font-mono text-[10px] uppercase tracking-[0.2em] text-app-muted">
              {reading.label}
            </p>
            <div
              className={`arabic-text mb-10 text-[1.95rem] text-app-text md:text-[2.2rem]`}
              dir="rtl"
              lang="ar"
            >
              <span className={reading.className}>{reading.arabic}</span>
            </div>
            <p className="font-reading mx-auto max-w-[28ch] text-[0.9375rem] leading-7 text-app-muted md:mx-0">
              <span className="text-[10px] font-medium uppercase tracking-wider text-app-border">
                Reflection ·{" "}
              </span>
              {reading.reflectionPrompt}
            </p>
          </article>
        ))}
      </div>

      <dl className="mx-auto mt-12 max-w-md space-y-3 border-t border-app-border pt-10 text-[0.8125rem] leading-6 text-app-muted">
        <div className="flex gap-3">
          <dt className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-app-accent">
            Line
          </dt>
          <dd>
            Emerald underline highlights a recitational nuance; soft tint marks
            a sense-shading difference.
          </dd>
        </div>
      </dl>
    </section>
  );
}
