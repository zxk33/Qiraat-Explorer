"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CHAPTER_RECITERS,
  DEFAULT_CHAPTER_RECITER_ID,
  isKnownChapterReciterId,
  type ChapterReciterId,
} from "@/lib/chapter-reciters";

const STORAGE_RECITER_KEY = "qiraat-reciter-id";

function PlayIcon() {
  return (
    <svg
      aria-hidden
      className="h-4 w-4 shrink-0"
      fill="currentColor"
      viewBox="0 0 24 24"
    >
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg
      aria-hidden
      className="h-4 w-4 shrink-0"
      fill="currentColor"
      viewBox="0 0 24 24"
    >
      <path d="M6 5h4v14H6V5zm8 0h4v14h-4V5z" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg
      aria-hidden
      className="h-4 w-4 shrink-0"
      fill="currentColor"
      viewBox="0 0 24 24"
    >
      <path d="M6 6h12v12H6z" />
    </svg>
  );
}

type ChapterAudioResponse = {
  ok?: boolean;
  audioUrl?: string;
  error?: string;
};

export function SurahAudioButton({
  chapterId,
  chapterName,
}: {
  chapterId: number;
  chapterName: string;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loadedKeyRef = useRef<string | null>(null);
  const [reciterId, setReciterId] = useState<ChapterReciterId>(
    DEFAULT_CHAPTER_RECITER_ID
  );
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reciterLabel =
    CHAPTER_RECITERS.find((r) => r.id === reciterId)?.label ?? "Reciter";

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_RECITER_KEY);
      const id = saved ? Number(saved) : NaN;
      if (isKnownChapterReciterId(id)) setReciterId(id);
    } catch {
      /* ignore */
    }
  }, []);

  const stop = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    setPlaying(false);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onEnded = () => setPlaying(false);

    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);
    return () => {
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
    };
  }, []);

  useEffect(() => {
    window.addEventListener("quran-audio-play-verse", stop);
    window.addEventListener("quran-audio-toggle-verse", stop);
    window.addEventListener("quran-surah-audio-stop", stop);
    return () => {
      window.removeEventListener("quran-audio-play-verse", stop);
      window.removeEventListener("quran-audio-toggle-verse", stop);
      window.removeEventListener("quran-surah-audio-stop", stop);
    };
  }, [stop]);

  useEffect(() => {
    loadedKeyRef.current = null;
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    setPlaying(false);
    setError(null);
  }, [chapterId, reciterId]);

  async function resolveChapterAudioUrl() {
    const res = await fetch(
      `/api/chapter-audio/${chapterId}?reciter=${reciterId}`
    );
    const data = (await res.json()) as ChapterAudioResponse;
    if (!res.ok || !data.ok || !data.audioUrl) {
      throw new Error(data.error ?? "Could not load surah audio.");
    }
    return data.audioUrl;
  }

  async function toggleSurahAudio() {
    const audio = audioRef.current;
    if (!audio) return;
    setError(null);

    if (!audio.paused) {
      audio.pause();
      return;
    }

    window.dispatchEvent(new CustomEvent("quran-audio-stop"));
    const loadKey = `${chapterId}-${reciterId}`;

    if (
      loadedKeyRef.current === loadKey &&
      audio.src &&
      audio.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA
    ) {
      try {
        await audio.play();
      } catch {
        setError("Tap again if playback was blocked.");
      }
      return;
    }

    setLoading(true);
    try {
      const audioUrl = await resolveChapterAudioUrl();
      loadedKeyRef.current = loadKey;
      audio.src = audioUrl;
      audio.load();
      await audio.play();
    } catch (e) {
      loadedKeyRef.current = null;
      setError(e instanceof Error ? e.message : "Playback failed.");
    } finally {
      setLoading(false);
    }
  }

  function onReciterChange(next: number) {
    if (!isKnownChapterReciterId(next)) return;
    setReciterId(next);
    try {
      localStorage.setItem(STORAGE_RECITER_KEY, String(next));
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl rounded-2xl border border-app-border/80 bg-[color-mix(in_oklab,var(--app-card)_74%,transparent)] px-3 py-3 shadow-[0_10px_32px_rgba(0,0,0,0.12)] backdrop-blur-sm">
      <audio
        ref={audioRef}
        className="hidden"
        preload="metadata"
        playsInline
      />
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={() => void toggleSurahAudio()}
          disabled={loading}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-app-accent px-4 text-[13px] font-semibold text-slate-950 transition hover:opacity-90 disabled:opacity-50 sm:min-w-36"
          aria-label={`${playing ? "Pause" : "Play"} full recitation of ${chapterName}`}
        >
          {loading ? (
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-950/25 border-t-slate-950" />
          ) : playing ? (
            <PauseIcon />
          ) : (
            <PlayIcon />
          )}
          {loading ? "Loading" : playing ? "Pause" : "Play surah"}
        </button>

        <div className="flex min-w-0 flex-1 items-center gap-2">
          {playing ? (
            <button
              type="button"
              onClick={stop}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-app-border bg-app-card text-app-muted transition hover:border-app-accent/35 hover:text-app-text"
              aria-label="Stop surah recitation"
              title="Stop"
            >
              <StopIcon />
            </button>
          ) : null}
          <label className="min-w-0 flex-1">
            <span className="sr-only">Reciter</span>
            <select
              value={reciterId}
              onChange={(e) => onReciterChange(Number(e.target.value))}
              className="h-10 w-full rounded-xl border border-app-border bg-app-card px-3 text-[13px] font-medium text-app-text outline-none transition hover:border-app-accent/30 focus-visible:ring-1 focus-visible:ring-app-accent/40"
              title={reciterLabel}
            >
              {CHAPTER_RECITERS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {error ? (
        <p className="mt-3 rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2 text-[12px] text-red-700 dark:text-red-200">
          {error}
        </p>
      ) : null}
    </div>
  );
}
