/**
 * First/last mushaf page per surah (standard Madinah 604-page layout, aligned with Quran.com v4).
 * Used when the chapter API omits `pages` or the client fallback has no chapter payload.
 */
export const SURAH_MUSHAF_PAGE_RANGE: ReadonlyArray<readonly [number, number]> = [
  [1, 1],
  [2, 49],
  [50, 76],
  [77, 106],
  [106, 127],
  [128, 150],
  [151, 176],
  [177, 186],
  [187, 207],
  [208, 221],
  [221, 235],
  [235, 248],
  [249, 255],
  [255, 261],
  [262, 267],
  [267, 281],
  [282, 293],
  [293, 304],
  [305, 312],
  [312, 321],
  [322, 331],
  [332, 341],
  [342, 349],
  [350, 359],
  [359, 366],
  [367, 376],
  [377, 385],
  [385, 396],
  [396, 404],
  [404, 410],
  [411, 414],
  [415, 417],
  [418, 427],
  [428, 434],
  [434, 440],
  [440, 445],
  [446, 452],
  [453, 458],
  [458, 467],
  [467, 476],
  [477, 482],
  [483, 489],
  [489, 495],
  [496, 498],
  [499, 502],
  [502, 506],
  [507, 510],
  [511, 515],
  [515, 517],
  [518, 520],
  [520, 523],
  [523, 525],
  [526, 528],
  [528, 531],
  [531, 534],
  [534, 537],
  [537, 541],
  [542, 545],
  [545, 548],
  [549, 551],
  [551, 552],
  [553, 554],
  [554, 555],
  [556, 557],
  [558, 559],
  [560, 561],
  [562, 564],
  [564, 566],
  [566, 568],
  [568, 570],
  [570, 571],
  [572, 573],
  [574, 575],
  [575, 577],
  [577, 578],
  [578, 580],
  [580, 581],
  [582, 583],
  [583, 584],
  [585, 585],
  [586, 586],
  [587, 587],
  [587, 589],
  [589, 589],
  [590, 590],
  [591, 591],
  [591, 592],
  [592, 592],
  [593, 594],
  [594, 594],
  [595, 595],
  [595, 596],
  [596, 596],
  [596, 596],
  [597, 597],
  [597, 597],
  [598, 598],
  [598, 599],
  [599, 599],
  [599, 600],
  [600, 600],
  [600, 600],
  [601, 601],
  [601, 601],
  [601, 601],
  [602, 602],
  [602, 602],
  [602, 602],
  [603, 603],
  [603, 603],
  [603, 603],
  [604, 604],
  [604, 604],
  [604, 604],
];

export function getMushafPageBoundsForSurah(surahId: number): [number, number] {
  if (surahId < 1 || surahId > 114) return [1, 1];
  const r = SURAH_MUSHAF_PAGE_RANGE[surahId - 1];
  return r ? [r[0], r[1]] : [1, 1];
}

function isValidPageBounds(lo: number, hi: number): boolean {
  return (
    Number.isFinite(lo) &&
    Number.isFinite(hi) &&
    lo >= 1 &&
    hi <= 604 &&
    lo <= hi
  );
}

/**
 * Returns `[firstMushafPage, lastMushafPage]` for expanding the line loader.
 * Falls back to the static table when the API omits pages or sends invalid bounds.
 */
export function normalizeMushafPagesFromChapter(
  surahId: number,
  pages: number[] | undefined
): [number, number] {
  if (pages && pages.length >= 2) {
    const lo = Math.min(pages[0]!, pages[1]!);
    const hi = Math.max(pages[0]!, pages[1]!);
    if (isValidPageBounds(lo, hi)) return [lo, hi];
  }
  return getMushafPageBoundsForSurah(surahId);
}
