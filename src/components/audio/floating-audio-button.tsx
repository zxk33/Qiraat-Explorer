"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  CHAPTER_RECITERS,
  DEFAULT_CHAPTER_RECITER_ID,
  isKnownChapterReciterId,
  type ChapterReciterId,
} from "@/lib/chapter-reciters";

const STORAGE_RECITER_KEY = "qiraat-reciter-id";

export type VerseAudioFile = {
  verseKey: string;
  url: string;
};

export type FloatingAudioButtonProps = {
  chapterId: number;
  /** Optional override; otherwise the component tracks `[data-verse-key]` in translation or uses `chapterId:1`. */
  currentVerseKey?: string | null;
  /** If true, stop/reset when the target verse key changes. */
  stopOnVerseChange?: boolean;
  /** Compact UI variant for tight layouts (e.g. Slow Read). */
  compact?: boolean;
  /** Hide the floating FAB trigger (panel can still open via events). */
  showFab?: boolean;
  /** Close panel automatically once playback starts. */
  closeOnPlayStart?: boolean;
  /** Optional offset for vertical placement from bottom. */
  bottomOffset?: string;
  /** Optional pre-supplied clips (same verse keys as API). */
  audioFiles?: VerseAudioFile[];
  /** Bump internal verse tracking when translation verses mount. */
  translationVerseCount?: number;
};

function emitAudioState(verseKey: string, playing: boolean) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("quran-audio-state-change", {
      detail: { verseKey, playing },
    })
  );
}

function PlayGlyph({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className="block shrink-0"
      aria-hidden
    >
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}

function PauseGlyph({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className="block shrink-0"
      aria-hidden
    >
      <path d="M6 5h4v14H6V5zm8 0h4v14h-4V5z" />
    </svg>
  );
}

function WaveGlyph({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className="block shrink-0 opacity-80"
      aria-hidden
    >
      <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z" />
    </svg>
  );
}

export function FloatingAudioButton({
  chapterId,
  currentVerseKey: verseKeyProp,
  stopOnVerseChange = false,
  compact = false,
  showFab = true,
  closeOnPlayStart = false,
  bottomOffset,
  audioFiles,
  translationVerseCount = 0,
}: FloatingAudioButtonProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const fabRef = useRef<HTMLButtonElement | null>(null);

  const [open, setOpen] = useState(false);
  const [reciterId, setReciterId] = useState<ChapterReciterId>(
    DEFAULT_CHAPTER_RECITER_ID
  );
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [trackedVerseKey, setTrackedVerseKey] = useState<string | null>(null);
  const loadedKeyRef = useRef<string | null>(null);

  const effectiveVerseKey =
    verseKeyProp?.trim() ||
    trackedVerseKey ||
    `${chapterId}:1`;
  const effectiveVerseKeyRef = useRef(effectiveVerseKey);
  effectiveVerseKeyRef.current = effectiveVerseKey;

  const reciterLabel =
    CHAPTER_RECITERS.find((r) => r.id === reciterId)?.label ?? "";

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_RECITER_KEY);
      const id = saved ? Number(saved) : NaN;
      if (isKnownChapterReciterId(id)) setReciterId(id);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    const articles = document.querySelectorAll<HTMLElement>(
      "[data-verse-key]"
    );
    if (!articles.length) {
      setTrackedVerseKey(null);
      return undefined;
    }

    const first = articles[0]?.dataset.verseKey;
    if (first) setTrackedVerseKey(first);

    const io = new IntersectionObserver(
      (entries) => {
        let best: { el: HTMLElement; r: number } | null = null;
        for (const e of entries) {
          const t = e.target as HTMLElement;
          const r = e.intersectionRatio;
          if (r > 0 && (!best || r > best.r)) best = { el: t, r };
        }
        if (best?.el.dataset.verseKey)
          setTrackedVerseKey(best.el.dataset.verseKey);
      },
      {
        root: null,
        rootMargin: "-12% 0px -45% 0px",
        threshold: [0, 0.1, 0.25, 0.5, 0.75, 1],
      }
    );
    articles.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [chapterId, translationVerseCount]);

  useLayoutEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    const onPlay = () => {
      setPlaying(true);
      if (closeOnPlayStart) setOpen(false);
      emitAudioState(effectiveVerseKey, true);
    };
    const onPause = () => {
      setPlaying(false);
      emitAudioState(effectiveVerseKey, false);
    };
    const onEnded = () => {
      setPlaying(false);
      emitAudioState(effectiveVerseKey, false);
    };
    a.addEventListener("play", onPlay);
    a.addEventListener("pause", onPause);
    a.addEventListener("ended", onEnded);
    return () => {
      a.removeEventListener("play", onPlay);
      a.removeEventListener("pause", onPause);
      a.removeEventListener("ended", onEnded);
    };
  }, [closeOnPlayStart, effectiveVerseKey]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      const t = e.target as Node;
      if (panelRef.current?.contains(t)) return;
      if (fabRef.current?.contains(t)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const purge = useCallback(() => {
    loadedKeyRef.current = null;
    setError(null);
    const a = audioRef.current;
    if (a) {
      a.pause();
      a.removeAttribute("src");
      a.load();
    }
    setPlaying(false);
    emitAudioState(effectiveVerseKeyRef.current, false);
  }, []);

  useEffect(() => {
    purge();
  }, [chapterId, reciterId, purge]);

  useEffect(() => {
    if (!stopOnVerseChange) return;
    purge();
  }, [effectiveVerseKey, stopOnVerseChange, purge]);

  const resolveAudioUrl = useCallback(
    async (verseKey: string): Promise<string> => {
      const fromFiles = audioFiles?.find((f) => f.verseKey === verseKey)?.url;
      if (fromFiles?.trim()) return fromFiles.trim();
      const qs = new URLSearchParams({
        key: verseKey,
        reciter: String(reciterId),
      });
      const res = await fetch(`/api/verse-audio?${qs}`);
      const data = (await res.json()) as {
        ok?: boolean;
        audioUrl?: string;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.audioUrl) {
        throw new Error(data.error ?? "Could not load ayah audio.");
      }
      return data.audioUrl;
    },
    [audioFiles, reciterId]
  );

  const togglePlayPause = useCallback(async () => {
    const a = audioRef.current;
    if (!a) return;
    setError(null);

    if (!a.paused) {
      a.pause();
      return;
    }

    const loadKey = `${effectiveVerseKey}-${reciterId}`;
    if (
      loadedKeyRef.current === loadKey &&
      a.src &&
      a.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA
    ) {
      try {
        await a.play();
        if (closeOnPlayStart) setOpen(false);
      } catch {
        setError("Tap again if playback was blocked.");
      }
      return;
    }

    setLoading(true);
    try {
      const url = await resolveAudioUrl(effectiveVerseKey);
      loadedKeyRef.current = loadKey;
      a.src = url;
      a.load();
      await a.play();
      if (closeOnPlayStart) setOpen(false);
    } catch (e) {
      loadedKeyRef.current = null;
      setError(e instanceof Error ? e.message : "Playback failed.");
    } finally {
      setLoading(false);
    }
  }, [closeOnPlayStart, effectiveVerseKey, reciterId, resolveAudioUrl]);

  const playSpecificVerse = useCallback(
    async (targetVerseKey: string, allowTogglePause: boolean) => {
      const a = audioRef.current;
      if (!a) return;
      setError(null);

      const loadKey = `${targetVerseKey}-${reciterId}`;

      if (
        allowTogglePause &&
        !a.paused &&
        loadedKeyRef.current === loadKey
      ) {
        a.pause();
        return;
      }

      if (
        loadedKeyRef.current === loadKey &&
        a.src &&
        a.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA
      ) {
        try {
          await a.play();
          if (closeOnPlayStart) setOpen(false);
        } catch {
          setError("Tap again if playback was blocked.");
        }
        return;
      }

      setLoading(true);
      try {
        const url = await resolveAudioUrl(targetVerseKey);
        loadedKeyRef.current = loadKey;
        a.src = url;
        a.load();
        await a.play();
        if (closeOnPlayStart) setOpen(false);
      } catch (e) {
        loadedKeyRef.current = null;
        setError(e instanceof Error ? e.message : "Playback failed.");
      } finally {
        setLoading(false);
      }
    },
    [closeOnPlayStart, reciterId, resolveAudioUrl]
  );

  useEffect(() => {
    const onPlayVerse = (event: Event) => {
      const custom = event as CustomEvent<{ verseKey?: string; autoplay?: boolean }>;
      const verseKey = custom.detail?.verseKey?.trim();
      if (!verseKey) return;
      setTrackedVerseKey(verseKey);
      setOpen(true);
      if (custom.detail?.autoplay === false) {
        purge();
        return;
      }
      window.dispatchEvent(new CustomEvent("quran-surah-audio-stop"));
      void playSpecificVerse(verseKey, false);
    };
    const onToggleVerse = (event: Event) => {
      const custom = event as CustomEvent<{ verseKey?: string }>;
      const verseKey = custom.detail?.verseKey?.trim();
      if (!verseKey) return;
      setTrackedVerseKey(verseKey);
      window.dispatchEvent(new CustomEvent("quran-surah-audio-stop"));
      void playSpecificVerse(verseKey, true);
    };
    const onStop = () => purge();

    window.addEventListener(
      "quran-audio-play-verse",
      onPlayVerse as EventListener
    );
    window.addEventListener(
      "quran-audio-toggle-verse",
      onToggleVerse as EventListener
    );
    window.addEventListener("quran-audio-stop", onStop);
    return () =>
      {
        window.removeEventListener(
          "quran-audio-play-verse",
          onPlayVerse as EventListener
        );
        window.removeEventListener(
          "quran-audio-toggle-verse",
          onToggleVerse as EventListener
        );
        window.removeEventListener("quran-audio-stop", onStop);
      };
  }, [playSpecificVerse, purge]);

  const onReciterChange = (id: ChapterReciterId) => {
    try {
      localStorage.setItem(STORAGE_RECITER_KEY, String(id));
    } catch {
      /* ignore */
    }
    setReciterId(id);
  };

  const onFabClick = () => setOpen((o) => !o);

  const mainLabel = playing ? "Pause" : "Play";

  return (
    <>
      <audio ref={audioRef} className="hidden" preload="metadata" playsInline />

      <div
        className="pointer-events-auto fixed z-[99999] flex max-w-[calc(100vw-2rem)] flex-col items-end gap-2"
        style={{
          zIndex: 99999,
          bottom: bottomOffset ?? "max(1rem, env(safe-area-inset-bottom, 0px))",
          right: "max(1rem, env(safe-area-inset-right, 0px))",
          left: "auto",
        }}
      >
        {open ? (
          <div
            ref={panelRef}
            role="dialog"
            aria-label="Audio"
            className={`rounded-2xl border border-app-border bg-app-card shadow-md ${
              compact
                ? "w-[min(190px,calc(100vw-2rem))] p-2.5"
                : "w-[min(280px,calc(100vw-2rem))] p-4"
            }`}
          >
            <p className="mb-3 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-app-muted">
              Audio
            </p>

            <label className="mb-2 block">
              <span className="mb-1 block text-[11px] text-app-muted">
                Reciter
              </span>
              <select
                value={reciterId}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  if (isKnownChapterReciterId(n)) onReciterChange(n);
                }}
                className="w-full rounded-xl border border-app-border bg-app-card-elevated py-2 pl-3 pr-8 text-[13px] text-app-text outline-none focus-visible:ring-1 focus-visible:ring-app-accent/40"
              >
                {CHAPTER_RECITERS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </label>

            <p className="mb-3 truncate text-[11px] text-app-muted" title={reciterLabel}>
              {reciterLabel}
            </p>

            {error ? (
              <p className="mb-3 rounded-lg border border-red-500/25 bg-red-500/10 px-2 py-1.5 text-[11px] text-red-700 dark:text-red-200">
                {error}
              </p>
            ) : null}

            <button
              type="button"
              disabled={loading}
              onClick={() => void togglePlayPause()}
              className="mb-2 flex w-full items-center justify-center gap-2 rounded-xl border border-app-accent/40 bg-app-accent-muted py-2.5 text-[13px] font-medium text-app-accent transition hover:opacity-90 disabled:opacity-50"
            >
              {loading ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-app-accent/30 border-t-app-accent" />
              ) : playing ? (
                <>
                  <PauseGlyph size={16} />
                  {mainLabel}
                </>
              ) : (
                <>
                  <PlayGlyph size={16} />
                  {mainLabel}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={purge}
              className="w-full rounded-lg py-1.5 text-center text-[11px] font-medium uppercase tracking-wide text-app-muted transition hover:text-app-text"
            >
              Stop
            </button>

            <p className="mt-2 text-[9px] leading-relaxed text-app-muted">
              Ayah audio · Quran.com
            </p>
          </div>
        ) : null}

        {showFab ? (
          <button
            ref={fabRef}
            type="button"
            onClick={onFabClick}
            aria-expanded={open}
            aria-haspopup="dialog"
            className={`flex shrink-0 items-center gap-2 rounded-full border border-app-border bg-app-card text-[12px] font-medium text-app-text shadow-sm transition hover:border-app-accent/40 hover:bg-app-card-elevated ${
              compact ? "h-9 px-3" : "h-11 px-4"
            }`}
          >
            <WaveGlyph size={15} />
            <span>Audio</span>
          </button>
        ) : null}
      </div>
    </>
  );
}
