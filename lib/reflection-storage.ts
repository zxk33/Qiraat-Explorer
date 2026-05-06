export const REFLECTION_JOURNAL_KEY = "quran-reflection-journal";

export type ReflectionJournalEntry = {
  id: string;
  verseKey: string;
  verseArabic?: string;
  verseTranslation?: string;
  text: string;
  createdAt: string;
};

function safeParse(raw: string | null): ReflectionJournalEntry[] {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw) as unknown;
    if (!Array.isArray(v)) return [];
    return v.filter(
      (x): x is ReflectionJournalEntry =>
        typeof x === "object" &&
        x != null &&
        typeof (x as ReflectionJournalEntry).id === "string" &&
        typeof (x as ReflectionJournalEntry).verseKey === "string" &&
        typeof (x as ReflectionJournalEntry).text === "string" &&
        typeof (x as ReflectionJournalEntry).createdAt === "string"
    );
  } catch {
    return [];
  }
}

export function readReflectionJournal(): ReflectionJournalEntry[] {
  if (typeof window === "undefined") return [];
  try {
    return safeParse(localStorage.getItem(REFLECTION_JOURNAL_KEY));
  } catch {
    return [];
  }
}

export function writeReflectionJournal(entries: ReflectionJournalEntry[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(REFLECTION_JOURNAL_KEY, JSON.stringify(entries));
  } catch {
    /* ignore */
  }
}

export function appendReflectionEntry(entry: ReflectionJournalEntry) {
  const prev = readReflectionJournal();
  writeReflectionJournal([entry, ...prev]);
}
