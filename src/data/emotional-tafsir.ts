export type EmotionalState =
  | "anxious"
  | "grieving"
  | "overwhelmed"
  | "unmotivated"
  | "discipline"
  | "grateful"
  | "forgiveness"
  | "patience";

export type EmotionalTafsirItem = {
  state: EmotionalState;
  title: string;
  verseKey: string;
  theme: string;
  tafsirHint: string;
  reflectionPrompt: string;
  actionToday: string;
};

export const EMOTIONAL_TAFSIR_ITEMS: readonly EmotionalTafsirItem[] = [
  {
    state: "anxious",
    title: "Anxious",
    verseKey: "13:28",
    theme: "Hearts find rest in Allah's remembrance.",
    tafsirHint:
      "Classical tafsir highlights true tranquility through remembrance and trust, not control over every outcome.",
    reflectionPrompt:
      "What fear am I carrying right now, and how can dhikr soften it in this moment?",
    actionToday:
      "Spend five calm minutes in quiet dhikr (e.g. SubhanAllah, Alhamdulillah, Allahu Akbar).",
  },
  {
    state: "grieving",
    title: "Grieving",
    verseKey: "94:5",
    theme: "With hardship comes ease.",
    tafsirHint:
      "Tafsir explains this as repeated reassurance: difficulty is never permanent and relief is divinely paired with it.",
    reflectionPrompt:
      "Where have I already seen Allah opening a small door of ease in my hardship?",
    actionToday:
      "Write one du'a of trust and repeat it after each prayer today.",
  },
  {
    state: "overwhelmed",
    title: "Overwhelmed",
    verseKey: "2:286",
    theme: "Allah does not burden a soul beyond capacity.",
    tafsirHint:
      "Tafsir frames this as mercy and proportion: tests are measured, and believers ask for support and pardon.",
    reflectionPrompt:
      "What is one pressure I can hand back to Allah instead of carrying alone?",
    actionToday:
      "Choose one manageable next step only, and do it with Bismillah.",
  },
  {
    state: "unmotivated",
    title: "Unmotivated",
    verseKey: "53:39",
    theme: "A person has only what they strive for.",
    tafsirHint:
      "Tafsir emphasizes personal striving and accountability; outcomes are with Allah, effort is still required.",
    reflectionPrompt:
      "What sincere effort can I offer Allah today even if my energy is low?",
    actionToday:
      "Do one focused 15-minute block of Qur'an reading or revision.",
  },
  {
    state: "discipline",
    title: "Seeking discipline",
    verseKey: "103:1",
    theme: "Time is a trust.",
    tafsirHint:
      "Tafsir treats Surah Al-'Asr as a warning against wasting life unless faith, good deeds, truth, and patience are upheld.",
    reflectionPrompt:
      "How would I treat this hour differently if I saw it as an amanah from Allah?",
    actionToday:
      "Schedule one fixed daily Qur'an slot and protect it like an appointment.",
  },
  {
    state: "grateful",
    title: "Grateful",
    verseKey: "14:7",
    theme: "Gratitude increases blessings.",
    tafsirHint:
      "Tafsir explains gratitude as both words and conduct; increase can be in barakah, guidance, and stability.",
    reflectionPrompt:
      "Which blessing have I overlooked lately, and how can I thank Allah for it?",
    actionToday:
      "List three blessings and say Alhamdulillah for each with intention.",
  },
  {
    state: "forgiveness",
    title: "Seeking forgiveness",
    verseKey: "39:53",
    theme: "Never despair of Allah's mercy.",
    tafsirHint:
      "Tafsir presents this as a major opening of hope for sinners: despair is rejected and repentance is invited.",
    reflectionPrompt:
      "What part of my heart still doubts Allah's mercy, and what truth corrects it?",
    actionToday:
      "Read this verse slowly three times and make sincere istighfar afterwards.",
  },
  {
    state: "patience",
    title: "Need patience",
    verseKey: "2:153",
    theme: "Seek help through patience and prayer.",
    tafsirHint:
      "Tafsir links sabr with active worship and dependence on Allah, especially through prayer during hardship.",
    reflectionPrompt:
      "Where is sabr most needed in my life this week, and how can salah support it?",
    actionToday:
      "Before your next prayer, pause for one minute and ask Allah specifically for sabr.",
  },
];

export const EMOTIONAL_BY_STATE: Record<EmotionalState, EmotionalTafsirItem> =
  EMOTIONAL_TAFSIR_ITEMS.reduce(
    (acc, item) => {
      acc[item.state] = item;
      return acc;
    },
    {} as Record<EmotionalState, EmotionalTafsirItem>
  );
