"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  readReflectionJournal,
  REFLECTION_JOURNAL_KEY,
  type ReflectionJournalEntry,
  writeReflectionJournal,
} from "@/lib/reflection-storage";

export function ReflectionJournalClient() {
  const [entries, setEntries] = useState<ReflectionJournalEntry[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftText, setDraftText] = useState("");

  useEffect(() => {
    function reload() {
      setEntries(readReflectionJournal());
    }
    reload();
    function onStorage(e: StorageEvent) {
      if (e.key === REFLECTION_JOURNAL_KEY || e.key === null) reload();
    }
    window.addEventListener("storage", onStorage);
    window.addEventListener("quran-reflection-saved", reload);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("quran-reflection-saved", reload);
    };
  }, []);

  useEffect(() => {
    async function hydrateMissingArabic() {
      const missing = entries.filter((e) => !e.verseArabic?.trim());
      if (!missing.length) return;
      try {
        const updates = await Promise.all(
          missing.map(async (entry) => {
            const [chapter, ayah] = entry.verseKey.split(":");
            if (!chapter || !ayah) return null;
            const res = await fetch(`/api/verse/${chapter}/${ayah}`, {
              cache: "no-store",
            });
            if (!res.ok) return null;
            const json = (await res.json()) as {
              ok?: boolean;
              verse?: {
                arabicText?: string;
                textUthmani?: string;
                translationText?: string;
                translation?: string;
              };
            };
            const arabic =
              json.verse?.arabicText?.trim() ?? json.verse?.textUthmani?.trim() ?? "";
            if (!json.ok || !arabic) return null;
            return {
              id: entry.id,
              verseArabic: arabic,
              verseTranslation:
                entry.verseTranslation ||
                json.verse?.translationText?.trim() ||
                json.verse?.translation?.trim() ||
                undefined,
            };
          })
        );
        const validUpdates: Array<{
          id: string;
          verseArabic: string;
          verseTranslation?: string;
        }> = [];
        for (const u of updates) {
          if (u && u.verseArabic) validUpdates.push(u);
        }
        const map = new Map(validUpdates.map((u) => [u.id, u]));
        if (!map.size) return;
        const next = entries.map((entry) => {
          const u = map.get(entry.id);
          if (!u) return entry;
          return {
            ...entry,
            verseArabic: u.verseArabic,
            verseTranslation: u.verseTranslation ?? entry.verseTranslation,
          };
        });
        writeReflectionJournal(next);
        setEntries(next);
      } catch {
        /* ignore hydration failures */
      }
    }
    void hydrateMissingArabic();
  }, [entries]);

  function clearAll() {
    if (!entries.length) return;
    if (!confirm("Clear all reflections from this device?")) return;
    try {
      localStorage.removeItem(REFLECTION_JOURNAL_KEY);
      setEntries([]);
    } catch {
      /* ignore */
    }
  }

  function startEdit(entry: ReflectionJournalEntry) {
    setEditingId(entry.id);
    setDraftText(entry.text);
  }

  function cancelEdit() {
    setEditingId(null);
    setDraftText("");
  }

  function saveEdit(id: string) {
    const next = entries.map((entry) =>
      entry.id === id ? { ...entry, text: draftText.trim() || entry.text } : entry
    );
    writeReflectionJournal(next);
    setEntries(next);
    cancelEdit();
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("quran-reflection-saved"));
    }
  }

  return (
    <div dir="ltr" lang="en">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-app-border pb-6">
        <p className="max-w-xl text-[14px] leading-relaxed text-app-muted">
          Reflections stay on your device until you export or clear data in this
          browser.
        </p>
        <button
          type="button"
          onClick={clearAll}
          disabled={entries.length === 0}
          className="rounded-full border border-app-border px-4 py-1.5 text-[12px] text-app-muted transition enabled:hover:border-red-400/35 enabled:hover:text-red-700 enabled:dark:enabled:hover:text-red-300 disabled:opacity-30"
        >
          Clear all
        </button>
      </div>

      {entries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-app-border px-8 py-20 text-center">
          <p className="mx-auto max-w-sm text-[15px] leading-7 text-app-muted">
            When you tap <span className="text-app-accent">Reflect</span> on a verse
            and save a note, it appears here—a quiet journal of how the Qurʼān speaks
            to you.
          </p>
          <Link
            href="/read"
            className="mt-8 inline-block text-[14px] font-medium text-app-accent hover:underline"
          >
            Open the reader →
          </Link>
        </div>
      ) : (
        <ul className="space-y-0 divide-y divide-app-border border-t border-app-border">
          {entries.map((e) => (
            <li key={e.id} className="py-10 first:pt-8">
              <p className="mb-4 font-mono text-[11px] text-app-muted tabular-nums">
                <Link
                  href={`/read/${e.verseKey.split(":")[0] ?? "1"}#ayah-${e.verseKey.replace(":", "-")}`}
                  className="hover:text-app-accent"
                >
                  {e.verseKey}
                </Link>
                <span className="mx-2 opacity-35" aria-hidden>
                  ·
                </span>
                <time dateTime={e.createdAt}>
                  {new Date(e.createdAt).toLocaleString(undefined, {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </time>
              </p>
              {e.verseArabic || e.verseTranslation ? (
                <div className="mb-5 space-y-2 rounded-xl border border-app-border bg-[color-mix(in_oklab,var(--app-card)_90%,transparent)] p-4">
                  {e.verseArabic ? (
                    <p
                      className="font-kfgqpc text-right text-[clamp(1.4rem,2.2vw,1.85rem)] leading-[2.3] text-app-text"
                      dir="rtl"
                      lang="ar"
                    >
                      {e.verseArabic}
                    </p>
                  ) : null}
                  {e.verseTranslation ? (
                    <p className="font-reading text-[14px] leading-7 text-app-muted">
                      {e.verseTranslation}
                    </p>
                  ) : null}
                </div>
              ) : null}
              {editingId === e.id ? (
                <div className="space-y-3">
                  <textarea
                    value={draftText}
                    onChange={(ev) => setDraftText(ev.target.value)}
                    rows={4}
                    className="w-full resize-y rounded-xl border border-app-border bg-[color-mix(in_oklab,var(--app-card)_94%,transparent)] px-3 py-2 text-[14px] text-app-text outline-none focus-visible:ring-1 focus-visible:ring-app-accent/40"
                  />
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => saveEdit(e.id)}
                      className="rounded-full border border-app-border px-4 py-1.5 text-[12px] font-medium text-app-text hover:border-app-accent/45"
                    >
                      Save edit
                    </button>
                    <button
                      type="button"
                      onClick={cancelEdit}
                      className="text-[12px] text-app-muted hover:text-app-text"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <p className="font-reading whitespace-pre-wrap text-[15px] leading-7 text-app-text">
                    {e.text}
                  </p>
                  <button
                    type="button"
                    onClick={() => startEdit(e)}
                    className="mt-3 rounded-full border border-app-border px-3 py-1 text-[11px] text-app-muted hover:border-app-accent/40 hover:text-app-text"
                  >
                    Edit note
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
