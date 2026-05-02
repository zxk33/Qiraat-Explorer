"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MinimalButton } from "@/app/components/ui/minimal-button";

const explanationTemplates = [
  "This ayah centers on Allah's guidance and authority, calling the reader to respond with humility and trust.",
  "Classical tafsir often connects this ayah to accountability, showing that faith is lived through choices, not claims alone.",
  "A key thread in this ayah is dependence on Allah, with language that trains the heart toward sincerity and reliance.",
  "This verse highlights moral direction: truth is recognized, then followed with patience and obedience.",
];

function pickByVerse(verseKey: string, options: string[]) {
  const seed = Array.from(verseKey).reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return options[seed % options.length]!;
}

type TafsirPreviewPayload = {
  excerpt?: string;
  resource_name?: string;
  language_name?: string;
};

type TafsirPreviewResponse = {
  ok: boolean;
  tafsir?: TafsirPreviewPayload | null;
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

type OpenPanel = "explanation" | "tafsirPlus" | "apply" | null;

export function VerseInsightPanel({
  verseKey,
  translationText,
  arabicText = "",
}: {
  verseKey: string;
  translationText: string;
  arabicText?: string;
}) {
  const [openPanel, setOpenPanel] = useState<OpenPanel>(null);
  const [tafsirLoading, setTafsirLoading] = useState(false);
  const [tafsirData, setTafsirData] = useState<TafsirPreviewResponse | null>(
    null
  );

  const [applyLoading, setApplyLoading] = useState(false);
  const [applyData, setApplyData] = useState<ApplyPayload | null>(null);
  const [applyError, setApplyError] = useState<string | null>(null);

  const explanationBody = pickByVerse(verseKey, explanationTemplates);
  const translationLead = translationText
    .replace(/<[^>]*>/g, "")
    .trim()
    .slice(0, 140);

  const fullTafsirHref = `/tafsir/${encodeURIComponent(verseKey)}`;

  const translationPlain = translationText
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  useEffect(() => {
    setTafsirData(null);
    setApplyData(null);
    setApplyError(null);
  }, [verseKey]);

  function toggle(panel: Exclude<OpenPanel, null>) {
    setOpenPanel((p) => (p === panel ? null : panel));
  }

  async function openTafsirPlus() {
    if (openPanel === "tafsirPlus") {
      setOpenPanel(null);
      return;
    }
    setOpenPanel("tafsirPlus");
    if (tafsirData) return;
    try {
      setTafsirLoading(true);
      const res = await fetch(
        `/api/tafsir/${encodeURIComponent(verseKey)}?preview=1`,
        { cache: "no-store" }
      );
      const json: TafsirPreviewResponse = await res.json();
      setTafsirData(json);
    } catch {
      setTafsirData({
        ok: false,
        error: "Could not load tafsir.",
      });
    } finally {
      setTafsirLoading(false);
    }
  }

  async function loadApplySuggestions() {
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
      if (json.ok && json.apply) {
        setApplyData(json.apply);
      } else {
        setApplyError(json.error ?? "Could not load suggestions.");
      }
    } catch {
      setApplyError("Could not load suggestions.");
    } finally {
      setApplyLoading(false);
    }
  }

  async function openApply() {
    if (openPanel === "apply") {
      setOpenPanel(null);
      return;
    }
    setOpenPanel("apply");
    await loadApplySuggestions();
  }

  function refreshApply() {
    void loadApplySuggestions();
  }

  return (
    <div className="border-t border-app-border pt-8">
      <div className="flex flex-wrap gap-x-1 gap-y-2 opacity-80 transition-opacity sm:opacity-0 sm:group-hover/study:opacity-100">
        <MinimalButton
          variant={openPanel === "explanation" ? "outline" : "ghost"}
          onClick={() => toggle("explanation")}
          className="px-1"
        >
          Note
        </MinimalButton>
        <span className="text-app-border">·</span>
        <MinimalButton
          variant={openPanel === "tafsirPlus" ? "outline" : "ghost"}
          onClick={() => void openTafsirPlus()}
          className="px-1"
        >
          Tafsir
        </MinimalButton>
        <span className="text-app-border">·</span>
        <MinimalButton
          variant={openPanel === "apply" ? "outline" : "ghost"}
          onClick={() => void openApply()}
          className="px-1"
        >
          Reflect
        </MinimalButton>
      </div>

      {openPanel && (
        <div className="mt-6 rounded-md border border-app-border bg-app-card pl-6 pr-5 py-6 shadow-[var(--shadow-study)] md:pr-8">
          {openPanel === "explanation" && (
            <div>
              <p className="mb-4 font-mono text-[10px] tracking-wider text-app-muted uppercase">
                {verseKey}
              </p>
              <p className="font-reading text-[0.9375rem] leading-7 text-app-text">
                <span className="text-app-muted">{explanationBody}</span>
                {translationLead ? ` ${translationLead}…` : ""}
              </p>
            </div>
          )}

          {openPanel === "tafsirPlus" && (
            <div>
              {tafsirLoading && (
                <p className="font-reading text-sm text-app-muted">Loading…</p>
              )}

              {!tafsirLoading && tafsirData?.ok && tafsirData.tafsir?.excerpt ? (
                <div className="space-y-5">
                  <p className="text-[11px] text-app-muted uppercase tracking-wider">
                    {tafsirData.tafsir.resource_name ?? "Tafsir"} · snippet
                  </p>
                  <p className="font-reading text-[0.9375rem] leading-7 text-app-text">
                    {tafsirData.tafsir.excerpt}
                  </p>
                  <Link
                    href={fullTafsirHref}
                    className="inline-block text-[11px] font-medium uppercase tracking-wider text-app-accent hover:underline"
                  >
                    Open full page →
                  </Link>
                </div>
              ) : null}

              {!tafsirLoading &&
                tafsirData?.ok &&
                !tafsirData.tafsir?.excerpt ? (
                  <p className="font-reading text-sm text-app-muted">
                    No excerpt for this āyah.
                  </p>
                ) : null}

              {!tafsirLoading && tafsirData && !tafsirData.ok && (
                <p className="font-reading text-sm text-red-600 dark:text-red-300">
                  {tafsirData.error ?? "Could not load tafsir."}
                </p>
              )}
            </div>
          )}

          {openPanel === "apply" && (
            <div>
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
                <p className="font-mono text-[10px] tracking-wider text-app-muted uppercase">
                  Guided reflection
                </p>
                {applyData && !applyLoading && (
                  <button
                    type="button"
                    onClick={refreshApply}
                    className="study-link hover:text-app-accent"
                  >
                    New prompts
                  </button>
                )}
              </div>

              {applyLoading && (
                <p className="font-reading text-sm text-app-muted">
                  Preparing reflections…
                </p>
              )}

              {!applyLoading && applyData && (
                <div className="space-y-8 font-reading text-[0.9375rem] leading-7">
                  <div>
                    <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-app-accent">
                      Reflection question
                    </h4>
                    <p className="text-app-text">
                      {applyData.internal_reflection}
                    </p>
                  </div>
                  <div>
                    <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-app-accent">
                      One action today
                    </h4>
                    <p className="text-app-text">{applyData.action_today}</p>
                  </div>
                  <div>
                    <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-app-accent">
                      One habit to build
                    </h4>
                    <p className="text-app-text">{applyData.long_term_habit}</p>
                  </div>
                </div>
              )}

              {!applyLoading && applyError && (
                <div className="space-y-4">
                  <p className="font-reading text-sm text-red-600 dark:text-red-300">
                    {applyError}
                  </p>
                  <button
                    type="button"
                    onClick={() => void loadApplySuggestions()}
                    className="study-link hover:text-app-accent"
                  >
                    Try again
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
