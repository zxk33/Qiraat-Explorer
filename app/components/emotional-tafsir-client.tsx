"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  EMOTIONAL_BY_STATE,
  EMOTIONAL_TAFSIR_ITEMS,
  type EmotionalState,
  type EmotionalTafsirItem,
} from "@/src/data/emotional-tafsir";

type VersePayload = {
  verseKey: string;
  verseNumber: number;
  textUthmani: string;
  translation: string;
};

function splitVerseKey(key: string): { chapter: string; ayah: string } | null {
  const [chapter, ayah] = key.split(":");
  if (!chapter || !ayah) return null;
  return { chapter, ayah };
}

function plainText(input: string): string {
  return input.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export function EmotionalTafsirClient() {
  const [selected, setSelected] = useState<EmotionalState | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verse, setVerse] = useState<VersePayload | null>(null);
  const [customEmotion, setCustomEmotion] = useState("");
  const [customReason, setCustomReason] = useState<string | null>(null);
  const [customLoading, setCustomLoading] = useState(false);

  const selectedItem = useMemo<EmotionalTafsirItem | null>(
    () => (selected ? EMOTIONAL_BY_STATE[selected] : null),
    [selected]
  );

  async function chooseState(state: EmotionalState, clearCustomReason = true) {
    setSelected(state);
    setError(null);
    setVerse(null);
    if (clearCustomReason) setCustomReason(null);
    setLoading(true);
    try {
      const item = EMOTIONAL_BY_STATE[state];
      const parts = splitVerseKey(item.verseKey);
      if (!parts) throw new Error("Invalid verse key.");
      const res = await fetch(`/api/verse/${parts.chapter}/${parts.ayah}`, {
        cache: "no-store",
      });
      const json = (await res.json()) as {
        ok?: boolean;
        verse?: VersePayload;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.verse) {
        throw new Error(json.error ?? "Could not load verse.");
      }
      setVerse(json.verse);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load verse.");
    } finally {
      setLoading(false);
    }
  }

  async function onCustomGuide() {
    const text = customEmotion.trim();
    if (!text) return;
    setCustomLoading(true);
    setError(null);
    setCustomReason(null);
    try {
      const res = await fetch("/api/emotional-tafsir/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emotion: text }),
        cache: "no-store",
      });
      const json = (await res.json()) as {
        ok?: boolean;
        suggestion?: { state?: EmotionalState; reason?: string };
        error?: string;
      };
      if (!res.ok || !json.ok || !json.suggestion?.state) {
        throw new Error(json.error ?? "Could not generate guided suggestion.");
      }
      const picked = json.suggestion.state;
      setCustomReason(json.suggestion.reason ?? null);
      await chooseState(picked, false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not generate suggestion.");
    } finally {
      setCustomLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-[900px] px-5 py-12 md:px-8 md:py-16">
      <header className="mb-10 text-center md:mb-12">
        <h1 className="font-reading text-[clamp(1.9rem,4vw,2.7rem)] font-semibold tracking-tight text-app-text">
          What does your heart need today?
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-[15px] leading-7 text-app-muted">
          Choose how you feel. Receive one focused āyah, a tafsīr doorway, and
          a practical action for today.
        </p>
      </header>

      <section className="mb-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {EMOTIONAL_TAFSIR_ITEMS.map((item) => {
          const active = selected === item.state;
          return (
            <button
              key={item.state}
              type="button"
              onClick={() => void chooseState(item.state)}
              className={`rounded-2xl border px-4 py-3 text-left transition ${
                active
                  ? "border-app-accent/50 bg-app-accent-muted text-app-text"
                  : "border-app-border bg-app-card text-app-text hover:border-app-accent/35"
              }`}
            >
              <p className="text-[14px] font-medium">{item.title}</p>
            </button>
          );
        })}
      </section>

      <section className="mb-10 rounded-2xl border border-app-border bg-app-card p-5 md:p-6">
        <p className="mb-2 text-[13px] font-medium text-app-text">Not sure which one fits?</p>
        <p className="mb-4 text-[13px] text-app-muted">
          Describe your feeling, and we’ll guide you to one curated Qur’an verse.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="flex-1">
            <span className="mb-2 block text-[12px] text-app-muted">Your emotion</span>
            <input
              value={customEmotion}
              onChange={(e) => setCustomEmotion(e.target.value)}
              placeholder="e.g. I feel restless and distracted"
              className="w-full rounded-xl border border-app-border bg-[color-mix(in_oklab,var(--app-card)_92%,transparent)] px-3 py-2 text-[14px] text-app-text outline-none focus-visible:ring-1 focus-visible:ring-app-accent/45"
            />
          </label>
          <button
            type="button"
            disabled={customLoading || !customEmotion.trim()}
            onClick={() => void onCustomGuide()}
            className="rounded-full border border-app-accent/45 bg-app-accent-muted px-5 py-2 text-[13px] font-medium text-app-text disabled:opacity-50"
          >
            {customLoading ? "Guiding…" : "Guide me"}
          </button>
        </div>
        {customReason ? (
          <p className="mt-3 text-[12px] text-app-muted">{customReason}</p>
        ) : null}
      </section>

      <section className="rounded-3xl border border-app-border bg-app-card p-6 md:p-8">
        {!selectedItem ? (
          <p className="text-center text-[15px] text-app-muted">
            Select an emotion to begin guided reflection.
          </p>
        ) : loading ? (
          <p className="text-center text-[15px] text-app-muted">Loading verse…</p>
        ) : error ? (
          <p className="text-center text-[15px] text-red-600 dark:text-red-300">
            {error}
          </p>
        ) : verse ? (
          <div>
            <p className="mb-2 text-[12px] uppercase tracking-wider text-app-muted">
              {selectedItem.title}
            </p>
            <p className="mb-5 text-[15px] text-app-accent">{selectedItem.theme}</p>

            <p
              dir="rtl"
              lang="ar"
              className="arabic-text mb-7 text-right text-[clamp(3rem,7vw,5.8rem)] leading-[2.05] text-app-text"
              style={{
                fontFamily: "var(--font-quran-com)",
                textWrap: "balance",
              }}
            >
              {verse.textUthmani}
            </p>

            <p className="mb-6 max-w-3xl text-[16px] leading-8 text-app-muted">
              {plainText(verse.translation)}
            </p>

            <div className="mb-7 flex flex-wrap items-center gap-3">
              <Link
                href={`/tafsir/${encodeURIComponent(selectedItem.verseKey)}`}
                className="rounded-full border border-app-border px-4 py-1.5 text-[12px] font-medium text-app-text hover:border-app-accent/45 hover:text-app-accent"
              >
                Open Tafsīr
              </Link>
              <Link
                href="/reflect"
                className="rounded-full border border-app-border px-4 py-1.5 text-[12px] font-medium text-app-text hover:border-app-accent/45 hover:text-app-accent"
              >
                Reflect
              </Link>
              <span className="text-[12px] text-app-muted">{selectedItem.verseKey}</span>
            </div>

            <div className="space-y-5 rounded-2xl border border-app-border bg-[color-mix(in_oklab,var(--app-card)_85%,transparent)] px-4 py-4">
              <div>
                <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-app-muted">
                  Reflection question
                </p>
                <p className="text-[15px] leading-7 text-app-text">
                  {selectedItem.reflectionPrompt}
                </p>
              </div>
              <div>
                <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-app-muted">
                  Action today
                </p>
                <p className="text-[15px] leading-7 text-app-text">
                  {selectedItem.actionToday}
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
