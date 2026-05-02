"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import {
  CHAPTER_RECITERS,
  DEFAULT_CHAPTER_RECITER_ID,
  isKnownChapterReciterId,
  type ChapterReciterId,
} from "@/lib/chapter-reciters";

const STORAGE_RECITER_KEY = "qiraat-reciter-id";
const STORAGE_VOLUME_KEY = "qiraat-audio-volume";

/** Dispatched from verse row “Listen” — toggles play like the main control. */
export const SURAH_AUDIO_PLAY_EVENT = "surah-audio-play-request";

function PlayIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}

function PauseIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M6 5h4v14H6V5zm8 0h4v14h-4V5z" />
    </svg>
  );
}

function SpeakerIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
    </svg>
  );
}

function SpeakerMuteIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.04-.2.06-.41.06-.63zM19 11.8c0 .94-.2 1.82-.53 2.65l1.5 1.5A9.983 9.983 0 0021 12c0-4.73-3.43-9.41-10-10.43v2.08c3.61.93 8 3.34 8 9.17zM4.41 3.86 3 5.27l4.73 4.73H5v8h8.73l3.99 4 2.73-2.73-8.71-8.71L4.41 3.86zm10.71 13.71L13.73 21H13v2H7v-6H4.73l-.18-.17-1 1zm-3.93-13.93L13 9.73V4l-.41.41-.41.43z" />
    </svg>
  );
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

type Props = {
  chapterId: number;
  /** `dock` — single compact row for sticky bar */
  variant?: "panel" | "dock";
};

export function SurahAudioPlayer({
  chapterId,
  variant = "panel",
}: Props) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loadedKeyRef = useRef<string | null>(null);
  const preMuteVolumeRef = useRef(1);
  const toggleRef = useRef<() => void>(() => {});

  const [reciterId, setReciterId] = useState<ChapterReciterId>(
    DEFAULT_CHAPTER_RECITER_ID
  );

  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volumePct, setVolumePct] = useState(100);
  const [muted, setMuted] = useState(false);

  const purgePlayback = useCallback(() => {
    loadedKeyRef.current = null;
    setError(null);
    setCurrentTime(0);
    setDuration(0);
    const a = audioRef.current;
    if (a) {
      a.pause();
      a.removeAttribute("src");
      a.load();
    }
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_RECITER_KEY);
      const id = saved ? Number(saved) : NaN;
      if (isKnownChapterReciterId(id)) setReciterId(id);
      const vs = localStorage.getItem(STORAGE_VOLUME_KEY);
      const v = vs != null ? Number(vs) : NaN;
      if (Number.isFinite(v) && v >= 0 && v <= 100)
        setVolumePct(Math.round(v));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    purgePlayback();
  }, [chapterId, purgePlayback]);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.volume = muted ? 0 : volumePct / 100;
  }, [volumePct, muted]);

  const bumpTimeline = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    setCurrentTime(a.currentTime);
    setDuration(Number.isFinite(a.duration) ? a.duration : 0);
  }, []);

  const loadKey = `${chapterId}-${reciterId}`;

  const onClickToggle = useCallback(async () => {
    const a = audioRef.current;
    if (!a) return;
    setError(null);

    if (!a.paused) {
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
      } catch {
        setError(
          "Tap again if playback was blocked — your browser needs a direct tap."
        );
      }
      return;
    }

    setIsLoading(true);
    try {
      const qs = `?reciter=${reciterId}`;
      const res = await fetch(`/api/chapter-audio/${chapterId}${qs}`);
      const data = (await res.json()) as {
        ok?: boolean;
        audioUrl?: string;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.audioUrl) {
        throw new Error(
          data.error ?? "Could not load recitation for this surah."
        );
      }
      loadedKeyRef.current = loadKey;
      a.src = data.audioUrl;
      a.volume = muted ? 0 : volumePct / 100;
      a.load();
      await a.play();
      bumpTimeline();
    } catch (e) {
      loadedKeyRef.current = null;
      setError(
        e instanceof Error ? e.message : "Could not play this recitation."
      );
    } finally {
      setIsLoading(false);
    }
  }, [bumpTimeline, chapterId, loadKey, muted, reciterId, volumePct]);

  toggleRef.current = () => {
    void onClickToggle();
  };

  useEffect(() => {
    const onEvt = () => toggleRef.current();
    window.addEventListener(SURAH_AUDIO_PLAY_EVENT, onEvt as EventListener);
    return () =>
      window.removeEventListener(SURAH_AUDIO_PLAY_EVENT, onEvt as EventListener);
  }, []);

  const onSeek = (value: number) => {
    const a = audioRef.current;
    if (!a || !duration) return;
    a.currentTime = value;
    setCurrentTime(value);
  };

  const onReciterPick = (e: ChangeEvent<HTMLSelectElement>) => {
    const n = Number(e.target.value);
    if (!isKnownChapterReciterId(n)) return;
    try {
      localStorage.setItem(STORAGE_RECITER_KEY, String(n));
    } catch {
      /* ignore */
    }
    purgePlayback();
    setReciterId(n);
  };

  const onVolumeSlide = (pct: number) => {
    setVolumePct(pct);
    setMuted(false);
    try {
      localStorage.setItem(STORAGE_VOLUME_KEY, String(pct));
    } catch {
      /* ignore */
    }
  };

  const toggleMute = () => {
    const a = audioRef.current;
    if (!a) return;
    if (!muted && a.volume > 0) {
      preMuteVolumeRef.current = Math.max(volumePct / 100, 0.05);
    }
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (nextMuted) {
      a.volume = 0;
    } else {
      const pct = Math.round(preMuteVolumeRef.current * 100);
      const next = pct > 0 ? pct : 80;
      setVolumePct(next);
      a.volume = next / 100;
    }
  };

  const progressMax = duration > 0 ? duration : 1;
  const progressVal = duration > 0 ? currentTime : 0;

  const ariaLabel = isPlaying ? "Pause surah audio" : "Play full surah audio";

  const shell =
    variant === "dock"
      ? "w-full rounded-lg border border-app-border bg-app-card/95 p-2"
      : "w-full max-w-xl rounded-xl border border-app-border bg-app-card p-4 shadow-[var(--shadow-study)]";

  return (
    <div data-surah-audio className={variant === "dock" ? "w-full" : "w-full max-w-xl"}>
      <audio
        ref={audioRef}
        className="hidden"
        preload="metadata"
        playsInline
        onTimeUpdate={bumpTimeline}
        onLoadedMetadata={bumpTimeline}
        onDurationChange={bumpTimeline}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
      />

      <div className={`${shell} text-app-text`}>
        {error ? (
          <p className="mb-2 rounded-md border border-red-500/25 bg-red-500/10 px-2 py-1.5 text-[11px] text-red-700 dark:text-red-200">
            {error}
          </p>
        ) : null}

        <div
          className={
            variant === "dock"
              ? "flex flex-wrap items-center gap-2 sm:gap-3"
              : "flex flex-wrap items-center gap-3"
          }
        >
          <button
            type="button"
            disabled={isLoading}
            aria-busy={isLoading}
            aria-label={ariaLabel}
            onClick={() => void onClickToggle()}
            className={`flex shrink-0 items-center justify-center rounded-full border border-app-accent/35 text-app-accent transition hover:bg-app-accent-muted ${
              variant === "dock"
                ? "h-10 w-10"
                : "h-12 w-12 border-app-accent-border"
            }`}
          >
            {isLoading ? (
              <span
                className="h-4 w-4 animate-spin rounded-full border-2 border-app-accent/25 border-t-app-accent"
                aria-hidden
              />
            ) : isPlaying ? (
              <PauseIcon className={variant === "dock" ? "h-4 w-4" : "h-5 w-5"} />
            ) : (
              <PlayIcon
                className={
                  variant === "dock"
                    ? "ml-0.5 h-4 w-4"
                    : "ml-0.5 h-6 w-6"
                }
              />
            )}
          </button>

          <div className="min-w-0 flex-1 basis-[140px]">
            <input
              type="range"
              min={0}
              max={progressMax}
              step={0.1}
              value={Math.min(progressVal, progressMax)}
              aria-label="Seek in surah"
              disabled={!duration}
              onChange={(e) => onSeek(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-app-accent disabled:cursor-not-allowed disabled:opacity-40"
            />
            <div className="mt-0.5 flex justify-between text-[10px] tabular-nums text-app-muted">
              <span>{formatTime(currentTime)}</span>
              <span>{duration > 0 ? formatTime(duration) : "—"}</span>
            </div>
          </div>

          <label className="flex min-w-0 shrink-0 items-center gap-1.5">
            <span className="sr-only">Reciter</span>
            <select
              value={reciterId}
              onChange={onReciterPick}
              suppressHydrationWarning
              className={`max-w-[10rem] truncate rounded-full border border-app-border bg-app-card-elevated text-app-text outline-none focus-visible:ring-1 focus-visible:ring-app-accent/40 sm:max-w-[11rem] ${
                variant === "dock"
                  ? "py-1 pl-2 pr-6 text-[10px]"
                  : "px-3 py-1.5 text-xs"
              }`}
            >
              {CHAPTER_RECITERS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </label>

          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              onClick={toggleMute}
              className="flex h-8 w-8 items-center justify-center rounded-md text-app-muted hover:bg-app-accent-muted hover:text-app-text"
              aria-label={muted ? "Unmute" : "Mute"}
            >
              {muted || volumePct === 0 ? (
                <SpeakerMuteIcon className="h-4 w-4" />
              ) : (
                <SpeakerIcon className="h-4 w-4" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={muted ? 0 : volumePct}
              aria-label="Volume"
              onChange={(e) => onVolumeSlide(Number(e.target.value))}
              className={`h-1 cursor-pointer accent-app-accent ${
                variant === "dock" ? "w-12 sm:w-16" : "w-20"
              }`}
            />
          </div>
        </div>

        {variant === "panel" ? (
          <p className="mt-3 text-[10px] text-app-muted">
            Full surah stream · Quranicaudio via Quran.com
          </p>
        ) : null}
      </div>
    </div>
  );
}
