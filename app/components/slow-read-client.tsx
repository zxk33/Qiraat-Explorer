"use client";

import { useEffect, useMemo, useState } from "react";
import { appendReflectionEntry, type ReflectionJournalEntry } from "@/lib/reflection-storage";
import { formatSurahTitleWithTransliteration } from "@/lib/surah-title";
import { FloatingAudioButton } from "@/src/components/audio/floating-audio-button";

const STORAGE_KEY = "slowRead:lastPosition";

type Chapter = {
  id: number;
  nameSimple: string;
  nameArabic: string;
  versesCount?: number;
  translatedName?: { name?: string };
};

type VersePayload = {
  verseKey: string;
  verseNumber: number;
  textUthmani: string;
  translation: string;
};

type WordAudio = {
  id: number;
  position: number;
  text: string;
  charType?: string;
  clickable?: boolean;
  audioUrl: string;
};

function newId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }
}

export function SlowReadClient({ chapters }: { chapters: Chapter[] }) {
  const [chapterId, setChapterId] = useState<number>(1);
  const [ayahNumber, setAyahNumber] = useState<number>(1);
  const [showTranslation, setShowTranslation] = useState(false);
  const [showReflect, setShowReflect] = useState(false);
  const [note, setNote] = useState("");
  const [hint, setHint] = useState<string | null>(null);
  const [verse, setVerse] = useState<VersePayload | null>(null);
  const [loadingVerse, setLoadingVerse] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioControlVisible, setAudioControlVisible] = useState(false);
  const [wordAudios, setWordAudios] = useState<WordAudio[]>([]);
  const [wordAudioLoading, setWordAudioLoading] = useState(false);
  const [activeWordId, setActiveWordId] = useState<number | null>(null);
  const [hasHydrated, setHasHydrated] = useState(false);

  const selectedChapter = useMemo(
    () => chapters.find((c) => c.id === chapterId) ?? chapters[0],
    [chapterId, chapters]
  );
  const selectedChapterTitle = selectedChapter
    ? formatSurahTitleWithTransliteration({
        nameSimple: selectedChapter.nameSimple,
        translatedName: selectedChapter.translatedName?.name,
      })
    : "Surah";
  const maxAyah = selectedChapter?.versesCount && selectedChapter.versesCount > 0
    ? selectedChapter.versesCount
    : undefined;

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { chapterId?: number; ayahNumber?: number };
      const c = Number(parsed.chapterId);
      const a = Number(parsed.ayahNumber);
      if (Number.isInteger(c) && c >= 1 && c <= 114 && Number.isInteger(a) && a >= 1) {
        setChapterId(c);
        setAyahNumber(a);
      }
    } catch {
      /* ignore */
    } finally {
      setHasHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hasHydrated || typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ chapterId, ayahNumber }));
    } catch {
      /* ignore */
    }
  }, [chapterId, ayahNumber, hasHydrated]);

  useEffect(() => {
    if (!selectedChapter) return;
    if (maxAyah && ayahNumber > maxAyah) setAyahNumber(maxAyah);
  }, [selectedChapter, maxAyah, ayahNumber]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoadingVerse(true);
      setError(null);
      setVerse(null);
      try {
        const res = await fetch(`/api/verse/${chapterId}/${ayahNumber}`, { cache: "no-store" });
        const json = (await res.json()) as {
          ok?: boolean;
          verse?: { verseKey?: string; verseNumber?: number; textUthmani?: string; translation?: string };
          error?: string;
        };
        if (!res.ok || !json.ok || !json.verse) {
          throw new Error(json.error ?? "Could not load ayah.");
        }
        if (cancelled) return;
        setVerse({
          verseKey: json.verse.verseKey ?? `${chapterId}:${ayahNumber}`,
          verseNumber: json.verse.verseNumber ?? ayahNumber,
          textUthmani: json.verse.textUthmani ?? "",
          translation: json.verse.translation ?? "",
        });
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Could not load ayah.");
      } finally {
        if (!cancelled) setLoadingVerse(false);
      }
    }
    void load();
    const wordNode = document.getElementById("slow-read-word-audio") as HTMLAudioElement | null;
    if (wordNode) {
      wordNode.pause();
      wordNode.removeAttribute("src");
      wordNode.load();
    }
    setWordAudios([]);
    setWordAudioLoading(true);
    void (async () => {
      try {
        const res = await fetch(`/api/verse-word-audio/${chapterId}/${ayahNumber}`, {
          cache: "no-store",
        });
        const json = (await res.json()) as {
          ok?: boolean;
          words?: WordAudio[];
        };
        if (res.ok && json.ok && Array.isArray(json.words)) {
          setWordAudios(json.words);
        }
      } catch {
        /* ignore word audio errors */
      } finally {
        setWordAudioLoading(false);
      }
    })();
    setNote("");
    setHint(null);
    setAudioPlaying(false);
    setAudioControlVisible(false);
    setActiveWordId(null);
    return () => {
      cancelled = true;
    };
  }, [chapterId, ayahNumber]);

  useEffect(() => {
    const node = document.getElementById("slow-read-word-audio") as HTMLAudioElement | null;
    if (!node) return;
    const onEnded = () => setActiveWordId(null);
    const onPause = () => setActiveWordId(null);
    node.addEventListener("ended", onEnded);
    node.addEventListener("pause", onPause);
    return () => {
      node.removeEventListener("ended", onEnded);
      node.removeEventListener("pause", onPause);
    };
  }, []);

  useEffect(() => {
    const currentKey = verse?.verseKey ?? `${chapterId}:${ayahNumber}`;
    function onAudioState(event: Event) {
      const custom = event as CustomEvent<{ verseKey?: string; playing?: boolean }>;
      const key = custom.detail?.verseKey?.trim();
      if (!key || key !== currentKey) return;
      setAudioPlaying(Boolean(custom.detail?.playing));
      setAudioControlVisible(true);
    }
    window.addEventListener("quran-audio-state-change", onAudioState as EventListener);
    return () =>
      window.removeEventListener("quran-audio-state-change", onAudioState as EventListener);
  }, [verse?.verseKey, chapterId, ayahNumber]);

  function onSaveReflection() {
    if (!verse) return;
    const text = note.trim();
    if (!text) {
      setHint("Write a short reflection first.");
      return;
    }
    const entry: ReflectionJournalEntry = {
      id: newId(),
      verseKey: verse.verseKey,
      verseArabic: verse.textUthmani || undefined,
      verseTranslation: verse.translation || undefined,
      text,
      createdAt: new Date().toISOString(),
    };
    appendReflectionEntry(entry);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("quran-reflection-saved"));
    }
    setHint("Saved to Reflection Journal.");
    setNote("");
    setTimeout(() => setHint(null), 2200);
  }

  function goPrev() {
    if (ayahNumber > 1) {
      setAyahNumber((n) => n - 1);
      return;
    }
    if (chapterId > 1) {
      const prevChapter = chapters.find((c) => c.id === chapterId - 1);
      setChapterId(chapterId - 1);
      setAyahNumber(prevChapter?.versesCount && prevChapter.versesCount > 0 ? prevChapter.versesCount : 1);
    }
  }

  function goNext() {
    if (!maxAyah || ayahNumber < maxAyah) {
      setAyahNumber((n) => n + 1);
      return;
    }
    if (chapterId < 114) {
      setChapterId((c) => c + 1);
      setAyahNumber(1);
    }
  }

  function finishSession() {
    setHint("Session finished. Position saved.");
    setShowReflect(false);
  }

  function playCurrentAyahRecitation() {
    const verseKey = verse?.verseKey ?? `${chapterId}:${ayahNumber}`;
    if (typeof window === "undefined") return;
    setAudioControlVisible(true);
    window.dispatchEvent(
      new CustomEvent("quran-audio-play-verse", {
        detail: { verseKey, autoplay: false },
      })
    );
  }

  function toggleCurrentAyahRecitation() {
    const verseKey = verse?.verseKey ?? `${chapterId}:${ayahNumber}`;
    if (typeof window === "undefined") return;
    setAudioControlVisible(true);
    window.dispatchEvent(
      new CustomEvent("quran-audio-toggle-verse", {
        detail: { verseKey },
      })
    );
  }

  async function playWordAudio(word: WordAudio) {
    if (word.charType !== "word" || !word.audioUrl) return;
    try {
      const node = document.getElementById("slow-read-word-audio") as HTMLAudioElement | null;
      if (!node) return;
      if (activeWordId === word.id && !node.paused) {
        node.pause();
        return;
      }
      node.pause();
      node.src = word.audioUrl;
      node.load();
      node.playbackRate = 1;
      setActiveWordId(word.id);
      await node.play();
    } catch {
      setActiveWordId(null);
    }
  }

  return (
    <section className="mx-auto flex w-full flex-col items-center text-center">
      <header className="w-full pb-7">
        <h1 className="font-reading text-[2rem] font-semibold tracking-tight text-app-text">Slow Reading Mode</h1>
        <p className="mx-auto mt-3 max-w-[48ch] text-[15px] leading-7 text-app-muted">
          A contemplative Qur&apos;an reading session, one ayah at a time.
        </p>
      </header>

      <div className="w-full max-w-[520px] pb-10">
        <label className="mb-2 block text-left text-[11px] tracking-wide text-app-muted">Surah</label>
        <select
          value={chapterId}
          onChange={(e) => {
            setChapterId(Number(e.target.value));
            setAyahNumber(1);
          }}
          className="w-full rounded-xl border border-app-border bg-transparent px-3 py-2.5 text-[14px] text-app-text outline-none focus-visible:ring-1 focus-visible:ring-app-accent/40"
        >
          {chapters.map((c) => (
            <option key={c.id} value={c.id}>
              {c.id}.{" "}
              {formatSurahTitleWithTransliteration({
                nameSimple: c.nameSimple,
                translatedName: c.translatedName?.name,
              })}
              {c.nameArabic ? ` — ${c.nameArabic}` : ""}
            </option>
          ))}
        </select>
      </div>

      <div className="w-full">
        <p className="mb-4 text-[12px] text-app-muted">
          {selectedChapterTitle} · Ayah {ayahNumber}
        </p>
        {loadingVerse ? <p className="text-[14px] text-app-muted">Loading ayah…</p> : null}
        {error ? <p className="text-[14px] text-red-600 dark:text-red-300">{error}</p> : null}
        {verse ? (
          <div className="mx-auto max-w-[760px]">
            {wordAudios.length > 0 ? (
              <p
                dir="rtl"
                lang="ar"
                className="text-right"
                style={{
                  fontSize: "clamp(2.7rem, 5.8vw, 4.6rem)",
                  lineHeight: 2,
                }}
              >
                {wordAudios.map((word, idx) => {
                  const showSpacer = idx < wordAudios.length - 1;
                  return word.charType === "word" ? (
                    <span
                      key={word.id}
                      dir="rtl"
                      lang="ar"
                      style={{ direction: "rtl", unicodeBidi: "isolate" }}
                    >
                      <button
                        type="button"
                        onClick={() => void playWordAudio(word)}
                        className="font-kfgqpc text-app-text transition hover:text-app-accent"
                        style={{
                          WebkitAppearance: "none",
                          appearance: "none",
                          background: "transparent",
                          border: "none",
                          padding: 0,
                          margin: 0,
                          cursor: "pointer",
                          direction: "rtl",
                          unicodeBidi: "isolate",
                          opacity: activeWordId === word.id ? 0.65 : 1,
                        }}
                        aria-label={`Play audio for word ${word.position}`}
                        title="Play this word"
                      >
                        {word.text}
                      </button>
                      {showSpacer ? <span aria-hidden>{"\u00A0"}</span> : null}
                    </span>
                  ) : (
                    <span
                      key={word.id}
                      dir="rtl"
                      lang="ar"
                      style={{ direction: "rtl", unicodeBidi: "isolate" }}
                    >
                      <span className="font-kfgqpc text-app-text" aria-hidden>
                        {word.text}
                      </span>
                      {showSpacer ? <span aria-hidden>{"\u00A0"}</span> : null}
                    </span>
                  );
                })}
              </p>
            ) : (
              <p
                className="font-kfgqpc text-right text-app-text"
                dir="rtl"
                lang="ar"
                style={{
                  fontSize: "clamp(2.7rem, 5.8vw, 4.6rem)",
                  lineHeight: 2,
                }}
              >
                {verse.textUthmani}
              </p>
            )}
            <p className="mt-2 text-[12px] text-app-muted">
              {wordAudioLoading
                ? "Loading word audio…"
                : "Tap a word to hear its pronunciation."}
            </p>
          </div>
        ) : null}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={playCurrentAyahRecitation}
          className="rounded-full border border-app-border px-3.5 py-1.5 text-[12px] text-app-muted hover:border-app-accent/40 hover:text-app-text"
        >
          Play recitation
        </button>
        {audioControlVisible ? (
          <button
            type="button"
            onClick={toggleCurrentAyahRecitation}
            className="rounded-full border border-app-border px-3.5 py-1.5 text-[12px] text-app-muted hover:border-app-accent/40 hover:text-app-text"
          >
            {audioPlaying ? "Pause" : "Resume"}
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => setShowTranslation((v) => !v)}
          className="rounded-full border border-app-border px-3.5 py-1.5 text-[12px] text-app-muted hover:border-app-accent/40 hover:text-app-text"
        >
          {showTranslation ? "Hide translation" : "Show translation"}
        </button>
        <button
          type="button"
          onClick={() => setShowReflect((v) => !v)}
          className="rounded-full border border-app-border px-3.5 py-1.5 text-[12px] text-app-muted hover:border-app-accent/40 hover:text-app-text"
        >
          Reflect
        </button>
        <button
          type="button"
          onClick={finishSession}
          className="rounded-full border border-app-border px-3.5 py-1.5 text-[12px] text-app-muted hover:border-app-accent/40 hover:text-app-text"
        >
          Finish session
        </button>
      </div>

      {showTranslation && verse?.translation ? (
        <p
          className="mt-8 max-w-[760px] text-left font-reading text-app-muted"
          style={{ fontSize: "20px", lineHeight: "2rem" }}
        >
          {verse.translation}
        </p>
      ) : null}

      {showReflect ? (
        <section className="mt-8 w-full max-w-[760px] text-left">
          <div className="space-y-2 text-[19px] leading-9 text-app-text">
            <p>What is this ayah asking of me?</p>
            <p>What quality does this ayah build?</p>
            <p>What is one action I can take today?</p>
          </div>
          <label className="mt-4 block text-[11px] tracking-wide text-app-muted">Your reflection</label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={4}
            className="mt-2 w-full resize-y rounded-xl border border-app-border bg-transparent px-3 py-2 text-[14px] text-app-text outline-none focus-visible:ring-1 focus-visible:ring-app-accent/40"
            placeholder="Write a short reflection..."
          />
          <div className="mt-3 flex items-center gap-3">
            <button
              type="button"
              onClick={onSaveReflection}
              className="rounded-full border border-app-border px-4 py-1.5 text-[12px] font-medium text-app-text hover:border-app-accent/40"
            >
              Save reflection
            </button>
            {hint ? <span className="text-[12px] text-app-accent">{hint}</span> : null}
          </div>
        </section>
      ) : null}

      <footer className="mt-12 flex w-full items-center justify-between gap-3 border-t border-app-border pt-6">
        <button
          type="button"
          onClick={goPrev}
          className="rounded-full border border-app-border px-4 py-2 text-[13px] text-app-text hover:border-app-accent/40"
        >
          Previous
        </button>
        <button
          type="button"
          onClick={goNext}
          className="rounded-full border border-app-border px-4 py-2 text-[13px] text-app-text hover:border-app-accent/40"
        >
          Next
        </button>
      </footer>
      <FloatingAudioButton
        chapterId={chapterId}
        currentVerseKey={verse?.verseKey ?? `${chapterId}:${ayahNumber}`}
        stopOnVerseChange
        compact
        closeOnPlayStart
        showFab={false}
        bottomOffset="max(5.75rem, env(safe-area-inset-bottom, 0px))"
      />
      <audio id="slow-read-word-audio" className="hidden" preload="metadata" />
    </section>
  );
}
