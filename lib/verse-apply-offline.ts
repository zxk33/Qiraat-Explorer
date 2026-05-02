import { randomInt } from "node:crypto";

export type ApplySuggestionSet = {
  action_today: string;
  internal_reflection: string;
  long_term_habit: string;
};

/** Short quote from translation for grounding (avoid huge strings). */
function snippet(translationPlain: string, max = 90): string {
  const t = translationPlain.replace(/\s+/g, " ").trim();
  if (!t) return "";
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const sp = cut.lastIndexOf(" ");
  return sp > 40 ? cut.slice(0, sp) + "…" : cut + "…";
}

const ACTIONS: ((ctx: { verseKey: string; s: string }) => string)[] = [
  ({ verseKey, s }) =>
    s
      ? `Write this āyah (${verseKey}) on a card and carry it today; once, read the English slowly before acting on a decision. It begins: “${s}”`
      : `Today, recite āyah ${verseKey} once after a prayer, then name one decision you will make with extra sincerity.`,
  ({ verseKey, s }) =>
    s
      ? `Find one conversation today where you can live out the tone of this verse: “${s}” — end the talk with duʿāʾ for that person.`
      : `Choose one conversation today to steer toward truth and gentleness, with ${verseKey} in mind.`,
  ({ verseKey, s }) =>
    `Give charity or a kind act today, however small, explicitly intending it as a response to reflecting on ${verseKey}${s ? ` (“${s.slice(0, 70)}…”)` : ""}.`,
  ({ verseKey, s }) =>
    s
      ? `For ten minutes, sit without your phone and return to this sentence from the verse: “${s.slice(0, 85)}…” — then do one right action you’ve been postponing.`
      : `Take ten quiet minutes to sit with āyah ${verseKey}, then do one deferred good deed.`,
  ({ verseKey, s }) =>
    `Before Maghrib (or before bed), read ${verseKey} once and ask: “What did I apply from this today?”${s ? ` Context: “${s.slice(0, 75)}…”` : ""}`,
  ({ verseKey, s }) =>
    s
      ? `Text or tell one trusted person a single takeaway from: “${s.slice(0, 80)}…” (${verseKey}) — keep it humble, not preachy.`
      : `Share one lesson from ${verseKey} with someone you trust, in one short sentence.`,
  ({ verseKey, s }) =>
    `Turn off distractions for one meal; before eating, recall ${verseKey}${s ? ` and its reminder: “${s.slice(0, 65)}…”` : ""}.`,
  ({ verseKey, s }) =>
    s
      ? `When you feel irritation today, pause and recite ${verseKey} silently, remembering: “${s.slice(0, 70)}…”`
      : `When stress rises today, pause, breathe, and recall ${verseKey} before you respond.`,
  ({ verseKey, s }) =>
    `Make one apology or repair you owe someone, if any — let ${verseKey}${s ? ` (“${s.slice(0, 60)}…”)` : ""} be your nudge.`,
  ({ verseKey, s }) =>
    s
      ? `Look up one word or phrase from the Arabic root you notice in this meaning: “${s.slice(0, 75)}…” and note how it shifts your view of ${verseKey}.`
      : `Spend five minutes with ${verseKey} in Arabic and translation side by side.`,
];

const REFLECTIONS: ((ctx: { verseKey: string; s: string }) => string)[] = [
  ({ verseKey, s }) =>
    s
      ? `Where in your week does the tension described here show up — “${s.slice(0, 88)}…” (${verseKey})?`
      : `What situation this week most needs the outlook of ${verseKey}?`,
  ({ verseKey, s }) =>
    s
      ? `If Allah looked only at how you lived the line “${s.slice(0, 80)}…”, what would you change first?`
      : `If you lived ${verseKey} fully for one day, what would look different tomorrow?`,
  ({ verseKey, s }) =>
    `Does your heart match your tongue when you claim this verse (${verseKey})${s ? ` — “${s.slice(0, 75)}…”` : ""}?`,
  ({ verseKey, s }) =>
    s
      ? `What fear or desire is this verse quietly challenging: “${s.slice(0, 85)}…”?`
      : `What fear or desire is ${verseKey} quietly challenging in you?`,
  ({ verseKey, s }) =>
    `Who is hardest for you to show the mercy or justice implied in ${verseKey}${s ? ` (“${s.slice(0, 70)}…”)` : ""}?`,
  ({ verseKey, s }) =>
    s
      ? `Which word in “${s.slice(0, 88)}…” catches your attention — and why today?`
      : `Which word or idea in ${verseKey} keeps returning to you — and why?`,
  ({ verseKey, s }) =>
    `Are you receiving this verse (${verseKey}) as information, or as instruction${s ? ` — “${s.slice(0, 72)}…”` : ""}?`,
  ({ verseKey, s }) =>
    s
      ? `How would someone who truly trusts this sentence sleep tonight: “${s.slice(0, 80)}…”?`
      : `How would someone who truly trusts ${verseKey} carry themselves today?`,
];

const HABITS: ((ctx: { verseKey: string; s: string }) => string)[] = [
  ({ verseKey, s }) =>
    `For two weeks, link ${verseKey} to a fixed daily moment (after Fajr or before sleep)${s ? ` — recall: “${s.slice(0, 65)}…”` : ""}.`,
  ({ verseKey, s }) =>
    s
      ? `Keep a one-line journal: each evening, one way you saw “${s.slice(0, 60)}…” reflected (or missed) in your day.`
      : `Each evening for two weeks, one line: how ${verseKey} showed up in your day.`,
  ({ verseKey, s }) =>
    `Choose a weekly review (Friday or Monday): re-read ${verseKey} and adjust one habit${s ? ` tied to “${s.slice(0, 55)}…”` : ""}.`,
  ({ verseKey, s }) =>
    s
      ? `Memorize this phrase from the translation and use it as a check: “${s.slice(0, 70)}…” — revisit weekly.`
      : `Memorize ${verseKey} in Arabic or English and recite it three times weekly with focus.`,
  ({ verseKey, s }) =>
    `Pair ${verseKey} with one act of service you repeat weekly — ${s ? `ground it in “${s.slice(0, 58)}…”` : "let the verse name your intention."}`,
  ({ verseKey, s }) =>
    s
      ? `Teach a child or friend one insight from “${s.slice(0, 72)}…” over the next month — short, age-appropriate.`
      : `Over the next month, explain ${verseKey} once to someone younger or newer to the Qurʾān.`,
  ({ verseKey, s }) =>
    `Guard a “no backbiting” or “no exaggeration” rule for 14 days, with ${verseKey}${s ? ` (“${s.slice(0, 50)}…”)` : ""} as your reminder.`,
  ({ verseKey, s }) =>
    s
      ? `Read a short tafsīr paragraph on ${verseKey} each weekend for a month — start from the themes in “${s.slice(0, 60)}…”`
      : `Read reliable tafsīr on ${verseKey} across four weekends, one section at a time.`,
];

/**
 * No external API: varied, translation-grounded suggestions. Different each call (random picks).
 */
export function generateApplySuggestionsOffline(input: {
  verseKey: string;
  translationPlain: string;
}): ApplySuggestionSet {
  const s = snippet(input.translationPlain);
  const ctx = { verseKey: input.verseKey, s };

  const ai = randomInt(0, ACTIONS.length);
  const ri = randomInt(0, REFLECTIONS.length);
  const hi = randomInt(0, HABITS.length);

  return {
    action_today: ACTIONS[ai]!(ctx),
    internal_reflection: REFLECTIONS[ri]!(ctx),
    long_term_habit: HABITS[hi]!(ctx),
  };
}
