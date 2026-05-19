"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  MUSHAF_RIWAYAH_OPTIONS,
  type MushafRiwayahId,
} from "@/lib/riwayah-options";

export function MushafRiwayahSelect({
  currentRiwayah,
}: {
  currentRiwayah: MushafRiwayahId;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <label className="min-w-0 flex-1">
      <span className="sr-only">Select riwayah</span>
      <select
        aria-label="Select riwayah"
        value={currentRiwayah}
        onChange={(event) => {
          const next = event.target.value as MushafRiwayahId;
          const params = new URLSearchParams(searchParams.toString());
          params.set("mode", "mushaf");
          if (!params.get("mushafPage")) params.set("mushafPage", "1");
          if (next === "hafs") {
            params.delete("riwayah");
          } else {
            params.set("riwayah", next);
          }
          router.push(`${pathname}?${params.toString()}`, { scroll: false });
        }}
        className="h-10 w-full rounded-lg border border-app-border bg-app-card px-3 text-[13px] font-semibold text-app-text outline-none focus-visible:ring-1 focus-visible:ring-app-accent/40"
      >
        {MUSHAF_RIWAYAH_OPTIONS.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
