import { NextRequest, NextResponse } from "next/server";
import {
  EMOTIONAL_TAFSIR_ITEMS,
  type EmotionalTafsirItem,
  type EmotionalState,
} from "@/src/data/emotional-tafsir";

const OPENAI_URL = "https://api.openai.com/v1/chat/completions";

type SuggestBody = {
  emotion?: string;
};

type SuggestJson = {
  state: EmotionalState;
  verseKey: string;
  reason: string;
};

function fallbackMatch(emotion: string): EmotionalTafsirItem {
  const e = emotion.toLowerCase();
  const checks: Array<{ keys: string[]; state: EmotionalState }> = [
    { keys: ["anx", "panic", "worry", "fear"], state: "anxious" },
    { keys: ["grief", "loss", "sad", "death"], state: "grieving" },
    { keys: ["overwhelm", "burnout", "pressure", "stressed"], state: "overwhelmed" },
    { keys: ["lazy", "unmotivated", "procrast", "stuck"], state: "unmotivated" },
    { keys: ["discipline", "routine", "consisten"], state: "discipline" },
    { keys: ["grateful", "thanks", "blessing"], state: "grateful" },
    { keys: ["forgive", "sin", "guilt", "repent"], state: "forgiveness" },
    { keys: ["patient", "sabr", "waiting"], state: "patience" },
  ];
  for (const c of checks) {
    if (c.keys.some((k) => e.includes(k))) {
      return (
        EMOTIONAL_TAFSIR_ITEMS.find((i) => i.state === c.state) ??
        EMOTIONAL_TAFSIR_ITEMS[0]!
      );
    }
  }
  return EMOTIONAL_TAFSIR_ITEMS[0]!;
}

export async function POST(request: NextRequest) {
  let body: SuggestBody;
  try {
    body = (await request.json()) as SuggestBody;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }

  const emotion = (body.emotion ?? "").trim();
  if (!emotion) {
    return NextResponse.json({ ok: false, error: "Please describe your feeling." }, { status: 400 });
  }

  const apiKey = process.env.OPENAI_API_KEY?.trim();

  const candidates = EMOTIONAL_TAFSIR_ITEMS.map((i) => ({
    state: i.state,
    title: i.title,
    verseKey: i.verseKey,
    theme: i.theme,
    tafsirHint: i.tafsirHint,
    reflectionPrompt: i.reflectionPrompt,
    actionToday: i.actionToday,
  }));

  if (!apiKey) {
    const picked = fallbackMatch(emotion);
    return NextResponse.json({
      ok: true,
      suggestion: {
        state: picked.state,
        verseKey: picked.verseKey,
        reason:
          "Matched from local curated guidance (OpenAI key not configured).",
      },
      source: "offline",
    });
  }

  const prompt = `User emotion: "${emotion}"

Choose exactly one item from this fixed candidate list. You MUST select ONLY from these verse keys and states (do not invent any new verse):
${JSON.stringify(candidates)}

Return strict JSON:
{"state":"one_state_from_list","verseKey":"one_verseKey_from_list","reason":"one concise sentence"}

Selection criteria:
- Best spiritual fit for current emotional state
- Gentle, practical, Qur'an-guided support
- No clinical framing`;

  try {
    const res = await fetch(OPENAI_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_EMOTIONAL_MODEL?.trim() || "gpt-4o-mini",
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "Output valid JSON only. Never invent verse keys. Must choose one candidate exactly.",
          },
          { role: "user", content: prompt },
        ],
      }),
      signal: AbortSignal.timeout(35_000),
    });

    if (!res.ok) {
      const fallback = fallbackMatch(emotion);
      return NextResponse.json({
        ok: true,
        suggestion: {
          state: fallback.state,
          verseKey: fallback.verseKey,
          reason: "Fallback match (AI unavailable).",
        },
        source: "offline_fallback",
      });
    }

    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const raw = data.choices?.[0]?.message?.content?.trim();
    if (!raw) throw new Error("Empty model response");
    const parsed = JSON.parse(raw) as SuggestJson;

    const valid = EMOTIONAL_TAFSIR_ITEMS.find(
      (i) => i.state === parsed.state && i.verseKey === parsed.verseKey
    );
    if (!valid) throw new Error("Model selected invalid candidate");

    return NextResponse.json({
      ok: true,
      suggestion: {
        state: valid.state,
        verseKey: valid.verseKey,
        reason: String(parsed.reason ?? "").trim() || "Chosen based on your described state.",
      },
      source: "openai",
    });
  } catch {
    const fallback = fallbackMatch(emotion);
    return NextResponse.json({
      ok: true,
      suggestion: {
        state: fallback.state,
        verseKey: fallback.verseKey,
        reason: "Fallback match (AI request failed).",
      },
      source: "offline_fallback",
    });
  }
}
