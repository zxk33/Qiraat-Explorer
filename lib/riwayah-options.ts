export type MushafRiwayahId = "hafs" | "khalaf" | "warsh";

export type MushafRiwayahOption = {
  id: MushafRiwayahId;
  label: string;
  description: string;
};

export const MUSHAF_RIWAYAH_OPTIONS: readonly MushafRiwayahOption[] = [
  {
    id: "hafs",
    label: "Hafs an Asim",
    description: "Default Madinah mushaf view",
  },
  {
    id: "khalaf",
    label: "Khalaf an Hamzah",
    description: "Same mushaf for now; differences coming later",
  },
  {
    id: "warsh",
    label: "Warsh",
    description: "Annotated Fatiha and Al-Ala pages",
  },
];

export function parseMushafRiwayah(raw?: string | string[]): MushafRiwayahId {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return MUSHAF_RIWAYAH_OPTIONS.some((option) => option.id === value)
    ? (value as MushafRiwayahId)
    : "hafs";
}

export function getMushafRiwayahLabel(id: MushafRiwayahId) {
  return (
    MUSHAF_RIWAYAH_OPTIONS.find((option) => option.id === id)?.label ||
    MUSHAF_RIWAYAH_OPTIONS[0].label
  );
}
