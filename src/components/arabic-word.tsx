"use client";

export default function ArabicWord({
  word,
  meaning,
}: {
  word: string;
  meaning?: string;
}) {
  if (!meaning) return <span className="mx-1 inline-block">{word}</span>;

  return (
    <span className="group relative mx-1 inline-block">
      <button
        type="button"
        className="cursor-pointer rounded-sm px-0.5 text-inherit outline-none"
        aria-label={`${word}: ${meaning}`}
      >
        {word}
      </button>
      <span className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-3 hidden -translate-x-1/2 whitespace-nowrap rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white shadow-xl group-focus-within:block">
        {meaning}
      </span>
    </span>
  );
}
