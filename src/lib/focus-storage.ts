export const FOCUS_SESSIONS_KEY = "quran-focus-sessions";
export const FOCUS_ACTIVE_SESSION_KEY = "quran-focus-active-session";

export type FocusType =
  | "reading"
  | "listening"
  | "memorising"
  | "reflection";

export type FocusSession = {
  id: string;
  startedAt: string;
  endedAt?: string;
  durationSeconds: number;
  type: FocusType;
};

export type FocusActiveSession = {
  id: string;
  type: FocusType;
  startedAt: string;
  lastResumedAt?: string;
  accumulatedSeconds: number;
  isPaused: boolean;
};

export function focusStorageAvailable(): boolean {
  return typeof window !== "undefined";
}

function parseJson<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function readFocusSessionsFromStorage(): FocusSession[] {
  if (!focusStorageAvailable()) return [];
  const data = parseJson<FocusSession[]>(
    localStorage.getItem(FOCUS_SESSIONS_KEY),
    []
  );
  if (!Array.isArray(data)) return [];
  return data.filter(
    (s): s is FocusSession =>
      typeof s === "object" &&
      s != null &&
      typeof s.id === "string" &&
      typeof s.startedAt === "string" &&
      typeof s.durationSeconds === "number" &&
      typeof s.type === "string"
  );
}

export function writeFocusSessionsToStorage(entries: FocusSession[]) {
  if (!focusStorageAvailable()) return;
  localStorage.setItem(FOCUS_SESSIONS_KEY, JSON.stringify(entries));
}

export function readActiveFocusSessionFromStorage(): FocusActiveSession | null {
  if (!focusStorageAvailable()) return null;
  const v = parseJson<FocusActiveSession | null>(
    localStorage.getItem(FOCUS_ACTIVE_SESSION_KEY),
    null
  );
  if (!v || typeof v !== "object") return null;
  if (
    typeof v.id !== "string" ||
    typeof v.startedAt !== "string" ||
    typeof v.type !== "string" ||
    typeof v.accumulatedSeconds !== "number" ||
    typeof v.isPaused !== "boolean"
  ) {
    return null;
  }
  return v;
}

export function writeActiveFocusSessionToStorage(
  active: FocusActiveSession | null
) {
  if (!focusStorageAvailable()) return;
  if (!active) {
    localStorage.removeItem(FOCUS_ACTIVE_SESSION_KEY);
    return;
  }
  localStorage.setItem(FOCUS_ACTIVE_SESSION_KEY, JSON.stringify(active));
}

export function appendFocusSessionToStorage(entry: FocusSession) {
  const prev = readFocusSessionsFromStorage();
  writeFocusSessionsToStorage([entry, ...prev]);
}
