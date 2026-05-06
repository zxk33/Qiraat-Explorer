"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  appendReflectionEntry,
  readReflectionJournal,
  type ReflectionJournalEntry,
} from "@/lib/reflection-storage";

type TafsirPayload = {
  excerpt?: string;
  resource_name?: string;
  language_name?: string;
};

type TafsirResponse = {
  ok: boolean;
  tafsir?: TafsirPayload | null;
  error?: string;
};

type ApplyPayload = {
  action_today: string;
  internal_reflection: string;
  long_term_habit: string;
};

type ApplyResponse = {
  ok: boolean;
  apply?: ApplyPayload;
  error?: string;
};

type OpenPanel = "tafsir" | "reflect" | null;

function newId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }
}

export function ReaderVersePanels({
  verseKey,
  translationPlain,
  arabicText,
}: {
  verseKey: string;
  translationPlain: string;
  arabicText: string;
}) {
  const [openPanel, setOpenPanel] = useState<OpenPanel>(null);
  const [tafsirLoading, setTafsirLoading] = useState(false);
  const [tafsirData, setTafsirData] = useState<TafsirResponse | null>(null);

  const [applyLoading, setApplyLoading] = useState(false);
  const [applyData, setApplyData] = useState<ApplyPayload | null>(null);
  const [applyError, setApplyError] = useState<string | null>(null);

  const [journalNote, setJournalNote] = useState("");
  const [saveHint, setSaveHint] = useState<string | null>(null);

  const fullTafsirHref = `/tafsir/${encodeURIComponent(verseKey)}`;
  const tafsirFallbackExcerpt =
    "Tafsīr is temporarily unavailable for this verse. Please try again shortly, or open the full commentary page when the API connection is restored.";

  useEffect(() => {
    setTafsirData(null);
    setApplyData(null);
    setApplyError(null);
    setJournalNote("");
    setSaveHint(null);
  }, [verseKey]);

  /** Load latest user note for this āyah from journal (optional seed). */
  useEffect(() => {
    if (typeof window === "undefined") return;
    const entries = readReflectionJournal();
    const found = entries.find((e) => e.verseKey === verseKey);
    if (found?.text) setJournalNote(found.text);
  }, [verseKey]);

  function toggle(panel: Exclude<OpenPanel, null>) {
    setOpenPanel((p) => (p === panel ? null : panel));
    setSaveHint(null);
  }

  async function openTafsir() {
    if (openPanel === "tafsir") {
      setOpenPanel(null);
      return;
    }
    setOpenPanel("tafsir");
    if (tafsirData) return;
    try {
      setTafsirLoading(true);
      const res = await fetch(
        `/api/tafsir/${encodeURIComponent(verseKey)}?preview=1`,
        { cache: "no-store" }
      );
      const json: TafsirResponse = await res.json();
      if (res.ok && json.ok) {
        setTafsirData(json);
      } else {
        setTafsirData({
          ok: true,
          tafsir: {
            excerpt: tafsirFallbackExcerpt,
            resource_name: "Tafsīr unavailable",
          },
        });
      }
    } catch {
      setTafsirData({
        ok: true,
        tafsir: {
          excerpt: tafsirFallbackExcerpt,
          resource_name: "Tafsīr unavailable",
        },
      });
    } finally {
      setTafsirLoading(false);
    }
  }

  async function loadApply() {
    setApplyData(null);
    setApplyError(null);
    setApplyLoading(true);
    try {
      const res = await fetch("/api/verse-apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          verseKey,
          translationPlain,
          arabicText: arabicText.trim(),
        }),
        cache: "no-store",
      });
      const json: ApplyResponse = await res.json();
      if (json.ok && json.apply) setApplyData(json.apply);
      else setApplyError(json.error ?? "Could not load suggestions.");
    } catch {
      setApplyError("Could not load suggestions.");
    } finally {
      setApplyLoading(false);
    }
  }

  async function openReflect() {
    if (openPanel === "reflect") {
      setOpenPanel(null);
      return;
    }
    setOpenPanel("reflect");
    if (!applyData && !applyLoading) await loadApply();
  }

  function saveToJournal() {
    const text = journalNote.trim();
    if (!text) {
      setSaveHint("Write something first.");
      return;
    }
    const entry: ReflectionJournalEntry = {
      id: newId(),
      verseKey,
      verseArabic: arabicText.trim() || undefined,
      verseTranslation: translationPlain.trim() || undefined,
      text,
      createdAt: new Date().toISOString(),
    };
    appendReflectionEntry(entry);
    setSaveHint("Saved to your journal.");
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("quran-reflection-saved"));
    }
    setTimeout(() => setSaveHint(null), 2600);
  }

  return (
    <div dir="ltr" lang="en">
      <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-2">
        <button type="button" className="reader-subtle-btn" onClick={openTafsir}>
          Tafsīr
        </button>
        <button
          type="button"
          className="reader-subtle-btn"
          onClick={() => void openReflect()}
        >
          Reflect
        </button>
      </div>

      {openPanel && (
        <div className="reader-panel reader-panel-quiet">
          {openPanel === "tafsir" && (
            <div>
              <p className="mb-3 text-[11px] font-medium tracking-wide text-app-muted">
                Tafsīr
              </p>
              {tafsirLoading ? (
                <p className="text-sm text-app-muted">Loading…</p>
              ) : null}
              {!tafsirLoading && tafsirData?.ok && tafsirData.tafsir?.excerpt ? (
                <div className="space-y-4">
                  <p className="text-[11px] text-app-muted">
                    {tafsirData.tafsir.resource_name ?? "Tafsīr"} · excerpt
                  </p>
                  <p className="font-reading text-[0.9375rem] leading-7 text-app-text">
                    {tafsirData.tafsir.excerpt}
                  </p>
                  <Link
                    href={fullTafsirHref}
                    className="inline-block text-[12px] font-medium text-app-accent hover:underline"
                  >
                    Open full commentary →
                  </Link>
                </div>
              ) : null}
              {!tafsirLoading &&
                tafsirData?.ok &&
                !tafsirData.tafsir?.excerpt && (
                  <p className="text-sm text-app-muted">
                    No excerpt for this verse.
                  </p>
                )}
              {!tafsirLoading && tafsirData && !tafsirData.ok && (
                <p className="text-sm text-red-600 dark:text-red-300">
                  {tafsirData.error ?? "Could not load tafsīr."}
                </p>
              )}
            </div>
          )}

          {openPanel === "reflect" && (
            <div className="space-y-6">
              <div>
                <p className="mb-3 text-[11px] font-medium tracking-wide text-app-muted">
                  Reflect · apply
                </p>
                {applyLoading ? (
                  <p className="text-sm text-app-muted">
                    Gathering prompts…
                  </p>
                ) : null}
                {!applyLoading && applyError && (
                  <>
                    <p className="text-sm text-red-600 dark:text-red-300">
                      {applyError}
                    </p>
                    <button
                      type="button"
                      onClick={() => void loadApply()}
                      className="reader-text-action mt-2"
                    >
                      Try again
                    </button>
                  </>
                )}
                {!applyLoading && applyData && (
                  <div className="space-y-6 font-reading text-[0.9375rem] leading-7">
                    <div>
                      <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-app-accent">
                        Reflection question
                      </p>
                      <p className="text-app-text">{applyData.internal_reflection}</p>
                    </div>
                    <div>
                      <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-app-accent">
                        One action today
                      </p>
                      <p className="text-app-text">{applyData.action_today}</p>
                    </div>
                    <div>
                      <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-app-accent">
                        Habit to build
                      </p>
                      <p className="text-app-text">{applyData.long_term_habit}</p>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="mb-2 block text-[11px] text-app-muted">
                  Your reflection
                </label>
                <textarea
                  value={journalNote}
                  onChange={(e) => setJournalNote(e.target.value)}
                  rows={4}
                  className="w-full resize-y rounded-xl border border-app-border bg-[color-mix(in_oklab,var(--reader-page-bg)_100%,transparent)] px-3 py-2 text-[13px] text-app-text outline-none focus-visible:ring-1 focus-visible:ring-app-accent/40"
                  placeholder="What does this verse ask of you?"
                />
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={saveToJournal}
                    className="rounded-full border border-app-border px-4 py-1.5 text-[12px] font-medium text-app-text hover:border-app-accent/50"
                  >
                    Save to journal
                  </button>
                  {saveHint ? (
                    <span className="text-[12px] text-app-accent">{saveHint}</span>
                  ) : null}
                  <Link
                    href="/reflect"
                    className="reader-text-action text-[12px]"
                  >
                    Open journal →
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
