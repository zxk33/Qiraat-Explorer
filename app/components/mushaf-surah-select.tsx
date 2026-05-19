"use client";

import { useRouter, useSearchParams } from "next/navigation";

export type MushafSurahOption = {
  id: number;
  name: string;
  transliteration?: string;
  arabicName: string;
  startPage: number;
};

export function MushafSurahSelect({
  currentId,
  options,
}: {
  currentId: number;
  options: readonly MushafSurahOption[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <label
      className="min-w-0 flex-1"
      style={{ display: "block", minWidth: 0, flex: "1 1 auto" }}
    >
      <span className="sr-only">Select surah</span>
      <select
        aria-label="Select surah"
        value={currentId}
        onChange={(e) => {
          const nextId = Number(e.target.value);
          const next = options.find((option) => option.id === nextId);
          if (!next) return;
          const params = new URLSearchParams(searchParams.toString());
          params.set("mode", "mushaf");
          params.set("mushafPage", String(next.startPage));
          router.push(`/read/${next.id}?${params.toString()}`);
        }}
        style={{
          width: "100%",
          height: "40px",
          border: "1px solid var(--app-border)",
          borderRadius: "8px",
          background: "var(--app-card)",
          color: "var(--app-text)",
          paddingInline: "0.75rem",
          fontSize: "13px",
          fontWeight: 650,
          outline: "none",
        }}
      >
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.id}. {option.name}
            {option.transliteration && option.transliteration !== option.name
              ? ` · ${option.transliteration}`
              : ""}
            {option.arabicName ? ` - ${option.arabicName}` : ""}
          </option>
        ))}
      </select>
    </label>
  );
}
