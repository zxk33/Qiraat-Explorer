export type KhalafAnnotationCategory =
  | "hafsDifference"
  | "idgham"
  | "imalah"
  | "sakt"
  | "sadAsZay"
  | "other";

export interface KhalafColourAnnotation {
  id: string;
  verseKey: string;
  wordText: string;
  wordIndex?: number;
  category: KhalafAnnotationCategory;
  note?: string;
}

export const khalafCategoryLabels: Record<KhalafAnnotationCategory, string> = {
  hafsDifference: "Differs from Ḥafṣ",
  idgham: "Idghām",
  imalah: "Imālah",
  sakt: "Sakt",
  sadAsZay: "Ṣād with Zāy sound",
  other: "Other",
};

export const khalafColourAnnotations: KhalafColourAnnotation[] = [
  // =========================
  // SURAH AL-FĀTIḤAH
  // =========================

  {
    id: "khalaf-1-4-malik",
    verseKey: "1:4",
    wordText: "مَالِكِ",
    category: "hafsDifference",
    note: "Marked as differing from Ḥafṣ.",
  },

  {
    id: "khalaf-1-7-alayhim-first",
    verseKey: "1:7",
    wordText: "عَلَيْهِمْ",
    category: "hafsDifference",
    note: "Marked in the Khalaf ʿan Ḥamzah reference.",
  },

  {
    id: "khalaf-1-7-alayhim-second",
    verseKey: "1:7",
    wordText: "عَلَيْهِمْ",
    wordIndex: 6,
    category: "hafsDifference",
    note: "Second occurrence in the verse.",
  },

  // =========================
  // AL-BAQARAH PAGE 1
  // 2:1–2:5
  // Starter annotation set
  // =========================

  {
    id: "khalaf-2-1-alif-lam-meem",
    verseKey: "2:1",
    wordText: "الم",
    category: "sakt",
    note: "Opening disconnected letters; shown as a special recitational point.",
  },

  {
    id: "khalaf-2-2-dhalika",
    verseKey: "2:2",
    wordText: "ذَٰلِكَ",
    category: "hafsDifference",
    note: "Marked as a Khalaf-related difference/reference point.",
  },

  {
    id: "khalaf-2-2-rayb",
    verseKey: "2:2",
    wordText: "رَيْبَ",
    category: "sakt",
    note: "Sakt/recitational pause-related annotation.",
  },

  {
    id: "khalaf-2-2-fihi",
    verseKey: "2:2",
    wordText: "فِيهِ",
    category: "hafsDifference",
    note: "Marked as differing from Ḥafṣ-style reading/notation.",
  },

  {
    id: "khalaf-2-3-yuminoona",
    verseKey: "2:3",
    wordText: "يُؤْمِنُونَ",
    category: "hafsDifference",
    note: "Hamzah-related reading point in Khalaf ʿan Ḥamzah.",
  },

  {
    id: "khalaf-2-3-ghayb",
    verseKey: "2:3",
    wordText: "بِالْغَيْبِ",
    category: "sakt",
    note: "Marked recitational feature.",
  },

  {
    id: "khalaf-2-4-yuminoona",
    verseKey: "2:4",
    wordText: "يُؤْمِنُونَ",
    category: "hafsDifference",
    note: "Hamzah-related reading point.",
  },

  {
    id: "khalaf-2-4-unzila-first",
    verseKey: "2:4",
    wordText: "أُنزِلَ",
    category: "hafsDifference",
    note: "Hamzah / form-related point.",
  },

  {
    id: "khalaf-2-4-unzila-second",
    verseKey: "2:4",
    wordText: "أُنزِلَ",
    wordIndex: 5,
    category: "hafsDifference",
    note: "Second occurrence in the verse.",
  },

  {
    id: "khalaf-2-4-akhirah",
    verseKey: "2:4",
    wordText: "وَبِالْآخِرَةِ",
    category: "sakt",
    note: "Marked recitational point.",
  },

  {
    id: "khalaf-2-5-ulaaika-first",
    verseKey: "2:5",
    wordText: "أُولَٰئِكَ",
    category: "hafsDifference",
    note: "Hamzah-related reading point.",
  },

  {
    id: "khalaf-2-5-ulaaika-second",
    verseKey: "2:5",
    wordText: "وَأُولَٰئِكَ",
    category: "hafsDifference",
    note: "Second related form in the verse.",
  },
];
