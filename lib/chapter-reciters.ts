/**
 * Allowed reciter IDs for full-surah audio (`/api/chapter-audio/...`).
 *
 * Discover more names: GET https://api.quran.com/api/v4/resources/recitations
 * Verify a given ID has chapter MP3s: GET
 * https://api.quran.com/api/v4/chapter_recitations/{reciterId}/1 → expect HTTP 200 + audio_url.
 * IDs not listed here are rejected by the API route (open allowlist only after checking).
 */
export const CHAPTER_RECITERS = [
  { id: 7, label: "Mishari Rashid Al-Afasy" },
  { id: 2, label: "Abdul Basit Murattal" },
  { id: 1, label: "Abdul Basit Mujawwad" },
  { id: 3, label: "Abdur-Rahman As-Sudais" },
  { id: 4, label: "Abu Bakr Ash-Shatri" },
  { id: 5, label: "Hani Ar-Rifai" },
  { id: 6, label: "Mahmoud Khalil Al-Husary" },
  { id: 12, label: "Mahmoud Khalil Al-Husary (muallim)" },
  { id: 9, label: "Mohamed Siddiq Al-Minshawi (murattal)" },
  { id: 8, label: "Mohamed Siddiq Al-Minshawi (mujawwad)" },
  { id: 10, label: "Saʿud Ash-Shuraym" },
  { id: 11, label: "Mohamed Al-Tablawi" },
] as const;

export type ChapterReciterId = (typeof CHAPTER_RECITERS)[number]["id"];

export const DEFAULT_CHAPTER_RECITER_ID: ChapterReciterId = 7;

const KNOWN_IDS = new Set<number>(
  CHAPTER_RECITERS.map((r) => r.id)
);

export function isKnownChapterReciterId(id: number): id is ChapterReciterId {
  return KNOWN_IDS.has(id);
}
