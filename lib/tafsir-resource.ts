/** Ibn Kathir (Abridged) — valid on Quran Foundation. Override via QF_TAFSIR_RESOURCE_ID. */
export const DEFAULT_TAFSIR_RESOURCE_ID = 169;

export function getTafsirResourceId(): number {
  const raw = process.env.QF_TAFSIR_RESOURCE_ID?.trim();
  if (raw) {
    const n = Number(raw);
    if (Number.isFinite(n) && n > 0) return n;
  }
  return DEFAULT_TAFSIR_RESOURCE_ID;
}
