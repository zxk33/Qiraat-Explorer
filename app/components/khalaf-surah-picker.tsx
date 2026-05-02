"use client";

import { useRouter } from "next/navigation";

export type KhalafSurahOption = {
  id: number;
  nameSimple: string;
};

export function KhalafSurahPicker({
  surahs,
  currentId,
  routeBase,
}: {
  surahs: readonly KhalafSurahOption[];
  currentId: number;
  routeBase: "/khalaf-mushaf" | "/khalaf-mushaf-debug";
}) {
  const router = useRouter();

  return (
    <label className="inline-flex max-w-full flex-col gap-1 font-mono text-[11px] text-app-muted sm:flex-row sm:items-center sm:gap-2">
      <span className="shrink-0">Surah</span>
      <select
        className="max-w-[min(100vw-4rem,20rem)] rounded border border-[color:var(--app-border)] bg-app-card px-2 py-1.5 text-left text-[11px] text-app-text shadow-sm outline-none ring-app-accent focus-visible:ring-2"
        aria-label="Select surah"
        value={currentId}
        onChange={(e) => {
          const next = parseInt(e.target.value, 10);
          if (!Number.isFinite(next) || next === currentId) return;
          router.push(`${routeBase}?s=${next}`);
          router.refresh();
        }}
      >
        {surahs.map((s) => (
          <option key={s.id} value={s.id}>
            {s.id}. {s.nameSimple}
          </option>
        ))}
      </select>
    </label>
  );
}
