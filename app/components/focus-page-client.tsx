"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import {
  endFocusSession,
  getActiveSessionElapsedSeconds,
  getCurrentActiveSession,
  getCurrentStreak,
  getRecentSessions,
  getTodayMinutes,
  getWeeklyMinutes,
  pauseFocusSession,
  resumeFocusSession,
  startFocusSession,
} from "@/src/lib/focus-sessions";
import type { FocusSession, FocusType } from "@/src/lib/focus-storage";

const SESSION_TYPES: ReadonlyArray<{ id: FocusType; label: string }> = [
  { id: "reading", label: "Reading" },
  { id: "listening", label: "Listening" },
  { id: "memorising", label: "Memorising" },
  { id: "reflection", label: "Reflection" },
];

let focusClockVersion = 0;
const focusClockListeners = new Set<() => void>();

function emitFocusClock() {
  focusClockVersion += 1;
  focusClockListeners.forEach((listener) => listener());
}

function subscribeFocusClock(listener: () => void) {
  focusClockListeners.add(listener);
  window.queueMicrotask(emitFocusClock);
  const id = window.setInterval(emitFocusClock, 1000);
  return () => {
    focusClockListeners.delete(listener);
    window.clearInterval(id);
  };
}

function getFocusClockSnapshot() {
  return focusClockVersion;
}

function getServerFocusClockSnapshot() {
  return 0;
}

function formatTimer(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  const hours = Math.floor(s / 3600);
  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(
      secs
    ).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function formatMinutes(mins: number): string {
  if (mins < 1) return "<1 min";
  const rounded = Math.round(mins);
  return `${rounded} min`;
}

function dayTitle(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Unknown";
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const candidate = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diffDays = Math.round((today.getTime() - candidate.getTime()) / 86_400_000);
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return d.toLocaleDateString(undefined, { weekday: "long" });
}

function groupRecentSessions(sessions: FocusSession[]) {
  const groups = new Map<string, FocusSession[]>();
  for (const s of sessions) {
    const key = dayTitle(s.startedAt);
    const current = groups.get(key) ?? [];
    current.push(s);
    groups.set(key, current);
  }
  return [...groups.entries()].map(([title, rows]) => ({ title, rows }));
}

export function FocusPageClient({
  autoStartType,
}: {
  autoStartType: FocusType | null;
}) {
  const [selectedType, setSelectedType] = useState<FocusType>(
    autoStartType ?? "reading"
  );
  const [completionMessage, setCompletionMessage] = useState<string | null>(null);
  const focusClock = useSyncExternalStore(
    subscribeFocusClock,
    getFocusClockSnapshot,
    getServerFocusClockSnapshot
  );
  const isHydrated = focusClock > 0;

  useEffect(() => {
    if (!autoStartType) return;
    window.queueMicrotask(() => {
      startFocusSession(autoStartType);
      setSelectedType(autoStartType);
      emitFocusClock();
    });
  }, [autoStartType]);

  const activeSnapshot = isHydrated ? getCurrentActiveSession() : null;
  const elapsedSeconds = isHydrated ? getActiveSessionElapsedSeconds() : 0;

  const weeklyRows = isHydrated ? getWeeklyMinutes() : [];
  const stats = {
    streak: isHydrated
      ? getCurrentStreak()
      : { currentStreak: 0, bestStreak: 0, totalMinutes: 0, totalSessions: 0 },
    todayMinutes: isHydrated ? getTodayMinutes() : 0,
    weeklyRows,
    weeklyTotal: Math.round(
      weeklyRows.reduce((sum, r) => sum + r.minutes, 0)
    ),
    recents: isHydrated ? getRecentSessions(20) : [],
  };

  const recentGroups = groupRecentSessions(stats.recents);

  const running = !!activeSnapshot && !activeSnapshot.isPaused;
  const timerValue = activeSnapshot ? elapsedSeconds : 0;

  function refreshFocusState() {
    emitFocusClock();
  }

  function onStart() {
    startFocusSession(selectedType);
    refreshFocusState();
    setCompletionMessage(null);
  }

  function onPauseResume() {
    if (!activeSnapshot) return;
    if (activeSnapshot.isPaused) resumeFocusSession();
    else pauseFocusSession();
    refreshFocusState();
  }

  function onEnd() {
    const ended = endFocusSession();
    refreshFocusState();
    if (ended) {
      const mins = Math.max(1, Math.round(ended.durationSeconds / 60));
      setCompletionMessage(`You spent ${mins} minutes with the Qur’an today.`);
    }
  }

  return (
    <div className="mx-auto max-w-[900px] px-5 py-12 md:px-8 md:py-16">
      <header className="mb-10 text-center md:mb-12">
        <p className="text-[12px] tracking-wide text-app-muted uppercase">Focus</p>
        <h1 className="mt-3 font-reading text-[2rem] font-semibold tracking-tight text-app-text">
          Qur’an Focus
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-[15px] leading-7 text-app-muted">
          A calm space to stay present while reading, listening, memorising, and reflecting.
        </p>
      </header>

      <section className="mb-10 rounded-3xl border border-app-border bg-app-card p-6 shadow-[var(--shadow-study)] md:p-8">
        <div className="mb-6 flex flex-wrap justify-center gap-2">
          {SESSION_TYPES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedType(t.id)}
              className={`rounded-full border px-4 py-2 text-[13px] font-medium transition ${
                selectedType === t.id
                  ? "border-app-accent/55 bg-app-accent-muted text-app-text"
                  : "border-app-border text-app-muted hover:text-app-text"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="text-center">
          <p className="mb-3 text-[12px] tracking-[0.16em] text-app-muted uppercase">
            Qur’an Focus
          </p>
          <div className="font-mono text-[clamp(2.4rem,7vw,4.2rem)] tabular-nums text-app-text">
            {formatTimer(timerValue)}
          </div>
          <p className="mt-3 text-[14px] text-app-muted">
            {SESSION_TYPES.find((t) => t.id === selectedType)?.label} session
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            {!activeSnapshot ? (
              <button
                type="button"
                onClick={onStart}
                className="rounded-full border border-app-accent/45 bg-app-accent-muted px-6 py-2.5 text-[14px] font-medium text-app-text"
              >
                Start Focus Session
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onPauseResume}
                  className="rounded-full border border-app-border px-6 py-2.5 text-[14px] font-medium text-app-text"
                >
                  {running ? "Pause" : "Resume"}
                </button>
                <button
                  type="button"
                  onClick={onEnd}
                  className="rounded-full border border-app-border px-6 py-2.5 text-[14px] font-medium text-app-text"
                >
                  End Session
                </button>
              </>
            )}
          </div>

          {completionMessage ? (
            <p className="mt-6 text-[15px] text-app-accent">{completionMessage}</p>
          ) : null}
        </div>
      </section>

      <section className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Today", value: formatMinutes(stats.todayMinutes) },
          { label: "Current streak", value: `${stats.streak.currentStreak} days` },
          { label: "Best streak", value: `${stats.streak.bestStreak} days` },
          { label: "Weekly total", value: `${stats.weeklyTotal} min` },
        ].map((card) => (
          <article
            key={card.label}
            className="rounded-2xl border border-app-border bg-app-card px-4 py-4"
          >
            <p className="text-[12px] text-app-muted">{card.label}</p>
            <p className="mt-2 text-[1.25rem] font-semibold text-app-text">{card.value}</p>
          </article>
        ))}
      </section>

      <section className="mb-8 rounded-2xl border border-app-border bg-app-card p-5">
        <h2 className="mb-5 text-[14px] font-medium text-app-text">Weekly focus</h2>
        <div className="flex items-end justify-between gap-3">
          {stats.weeklyRows.map((row) => {
            const max = Math.max(...stats.weeklyRows.map((r) => r.minutes), 1);
            const h = Math.max(8, Math.round((row.minutes / max) * 88));
            return (
              <div key={row.key} className="flex flex-1 flex-col items-center gap-2">
                <div
                  className="w-[10px] rounded-full bg-app-accent/65"
                  style={{ height: `${h}px` }}
                  title={`${row.minutes} min`}
                />
                <span className="text-[11px] text-app-muted">{row.label}</span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mb-8 rounded-2xl border border-app-border bg-app-card p-5">
        <h2 className="mb-4 text-[14px] font-medium text-app-text">Recent sessions</h2>
        {recentGroups.length === 0 ? (
          <p className="text-[14px] text-app-muted">No sessions yet. Start your first focus session.</p>
        ) : (
          <div className="space-y-5">
            {recentGroups.map((group) => (
              <div key={group.title}>
                <p className="mb-2 text-[12px] text-app-muted">{group.title}</p>
                <ul className="space-y-2">
                  {group.rows.map((s) => (
                    <li
                      key={s.id}
                      className="flex items-center justify-between border-b border-app-border/60 pb-2 text-[14px]"
                    >
                      <span className="text-app-text capitalize">{s.type}</span>
                      <span className="text-app-muted">
                        {Math.max(1, Math.round(s.durationSeconds / 60))} min
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-app-border bg-app-card p-5">
        <h2 className="mb-3 text-[14px] font-medium text-app-text">Friends Activity</h2>
        <p className="mb-4 text-[13px] text-app-muted">
          Placeholder for future shared focus circles and gentle accountability.
        </p>
        <ul className="space-y-2 text-[14px]">
          <li className="flex items-center justify-between">
            <span className="text-app-text">Ahmad</span>
            <span className="text-app-muted">42 min today</span>
          </li>
          <li className="flex items-center justify-between">
            <span className="text-app-text">Fatima</span>
            <span className="text-app-muted">31 min today</span>
          </li>
        </ul>
      </section>
    </div>
  );
}
