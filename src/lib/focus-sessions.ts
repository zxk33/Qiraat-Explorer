import {
  appendFocusSessionToStorage,
  type FocusActiveSession,
  type FocusSession,
  type FocusType,
  readActiveFocusSessionFromStorage,
  readFocusSessionsFromStorage,
  writeActiveFocusSessionToStorage,
} from "@/src/lib/focus-storage";

export type FocusStreakStats = {
  currentStreak: number;
  bestStreak: number;
  totalMinutes: number;
  totalSessions: number;
};

export type WeeklyMinutesRow = {
  key: string;
  label: string;
  minutes: number;
};

function newId() {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }
}

function nowIso() {
  return new Date().toISOString();
}

function elapsedSecondsSince(iso: string): number {
  const start = Date.parse(iso);
  if (!Number.isFinite(start)) return 0;
  return Math.max(0, Math.floor((Date.now() - start) / 1000));
}

function resolveDurationSeconds(active: FocusActiveSession): number {
  const run =
    !active.isPaused && active.lastResumedAt
      ? elapsedSecondsSince(active.lastResumedAt)
      : 0;
  return Math.max(0, Math.floor(active.accumulatedSeconds + run));
}

function normalizeDayKey(d: Date): string {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
    .toISOString()
    .slice(0, 10);
}

function dayKeyFromIso(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return normalizeDayKey(d);
}

function minutesFromSeconds(seconds: number): number {
  return Math.round((seconds / 60) * 10) / 10;
}

function clampType(type: string | null | undefined): FocusType {
  if (
    type === "reading" ||
    type === "listening" ||
    type === "memorising" ||
    type === "reflection"
  ) {
    return type;
  }
  return "reading";
}

export function getCurrentActiveSession(): FocusActiveSession | null {
  const active = readActiveFocusSessionFromStorage();
  if (!active) return null;
  return {
    ...active,
    type: clampType(active.type),
  };
}

export function startFocusSession(type: FocusType): FocusActiveSession {
  const current = getCurrentActiveSession();
  if (current) {
    if (current.type !== type) {
      current.type = type;
      writeActiveFocusSessionToStorage(current);
    }
    return current;
  }
  const ts = nowIso();
  const active: FocusActiveSession = {
    id: newId(),
    type,
    startedAt: ts,
    lastResumedAt: ts,
    accumulatedSeconds: 0,
    isPaused: false,
  };
  writeActiveFocusSessionToStorage(active);
  return active;
}

export function pauseFocusSession(): FocusActiveSession | null {
  const current = getCurrentActiveSession();
  if (!current || current.isPaused) return current;
  const next: FocusActiveSession = {
    ...current,
    accumulatedSeconds: resolveDurationSeconds(current),
    lastResumedAt: undefined,
    isPaused: true,
  };
  writeActiveFocusSessionToStorage(next);
  return next;
}

export function resumeFocusSession(): FocusActiveSession | null {
  const current = getCurrentActiveSession();
  if (!current || !current.isPaused) return current;
  const next: FocusActiveSession = {
    ...current,
    isPaused: false,
    lastResumedAt: nowIso(),
  };
  writeActiveFocusSessionToStorage(next);
  return next;
}

export function endFocusSession(): FocusSession | null {
  const current = getCurrentActiveSession();
  if (!current) return null;
  const session: FocusSession = {
    id: current.id,
    startedAt: current.startedAt,
    endedAt: nowIso(),
    durationSeconds: resolveDurationSeconds(current),
    type: current.type,
  };
  appendFocusSessionToStorage(session);
  writeActiveFocusSessionToStorage(null);
  return session;
}

export function getTodayMinutes(reference = new Date()): number {
  const day = normalizeDayKey(reference);
  const sessions = readFocusSessionsFromStorage();
  const totalSeconds = sessions
    .filter((s) => dayKeyFromIso(s.startedAt) === day)
    .reduce((sum, s) => sum + s.durationSeconds, 0);
  return minutesFromSeconds(totalSeconds);
}

export function getWeeklyMinutes(reference = new Date()): WeeklyMinutesRow[] {
  const sessions = readFocusSessionsFromStorage();
  const day = new Date(reference);
  const weekday = day.getDay();
  const mondayOffset = (weekday + 6) % 7;
  const monday = new Date(day);
  monday.setDate(day.getDate() - mondayOffset);

  const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const out: WeeklyMinutesRow[] = [];

  for (let i = 0; i < 7; i += 1) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const key = normalizeDayKey(d);
    const totalSeconds = sessions
      .filter((s) => dayKeyFromIso(s.startedAt) === key)
      .reduce((sum, s) => sum + s.durationSeconds, 0);
    out.push({ key, label: labels[i]!, minutes: minutesFromSeconds(totalSeconds) });
  }

  return out;
}

export function getCurrentStreak(reference = new Date()): FocusStreakStats {
  const sessions = readFocusSessionsFromStorage();
  const minutesByDay = new Map<string, number>();
  for (const s of sessions) {
    const key = dayKeyFromIso(s.startedAt);
    if (!key) continue;
    minutesByDay.set(key, (minutesByDay.get(key) ?? 0) + s.durationSeconds / 60);
  }

  const activeDays = [...minutesByDay.keys()].sort();
  let best = 0;
  let streak = 0;
  let prev: Date | null = null;
  for (const dayKey of activeDays) {
    const d = new Date(`${dayKey}T00:00:00`);
    if (!prev) streak = 1;
    else {
      const diff = Math.round((d.getTime() - prev.getTime()) / 86_400_000);
      streak = diff === 1 ? streak + 1 : 1;
    }
    if (streak > best) best = streak;
    prev = d;
  }

  const todayKey = normalizeDayKey(reference);
  const yesterday = new Date(reference);
  yesterday.setDate(reference.getDate() - 1);
  const yesterdayKey = normalizeDayKey(yesterday);

  let current = 0;
  if (minutesByDay.has(todayKey)) {
    current = 1;
    const probe = new Date(reference);
    while (true) {
      probe.setDate(probe.getDate() - 1);
      const k = normalizeDayKey(probe);
      if (minutesByDay.has(k)) current += 1;
      else break;
    }
  } else if (minutesByDay.has(yesterdayKey)) {
    current = 1;
    const probe = new Date(yesterday);
    while (true) {
      probe.setDate(probe.getDate() - 1);
      const k = normalizeDayKey(probe);
      if (minutesByDay.has(k)) current += 1;
      else break;
    }
  }

  const totalMinutes = minutesFromSeconds(
    sessions.reduce((sum, s) => sum + s.durationSeconds, 0)
  );

  return {
    currentStreak: current,
    bestStreak: best,
    totalMinutes,
    totalSessions: sessions.length,
  };
}

export function getRecentSessions(limit = 24): FocusSession[] {
  return readFocusSessionsFromStorage()
    .slice()
    .sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt))
    .slice(0, limit);
}

export function getActiveSessionElapsedSeconds(): number {
  const active = getCurrentActiveSession();
  if (!active) return 0;
  return resolveDurationSeconds(active);
}
