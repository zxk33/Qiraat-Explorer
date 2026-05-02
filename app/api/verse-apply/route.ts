import { isValidVerseKey } from "@quranjs/api";
import { NextRequest, NextResponse } from "next/server";
import { generateApplySuggestionsOffline } from "@/lib/verse-apply-offline";

const OPENAI_URL = "https://api.openai.com/v1/chat/completions";

type Body = {
  verseKey?: string;
  translationPlain?: string;
  arabicText?: string;
};

type ApplyJson = {
  action_today: string;
  internal_reflection: string;
  long_term_habit: string;
};

function stripTags(s: string): string {
  return s.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export async function POST(request: NextRequest) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }

  const verseKey = typeof body.verseKey === "string" ? body.verseKey.trim() : "";
  const translationPlain = stripTags(
    typeof body.translationPlain === "string" ? body.translationPlain : ""
  );
  const arabicText =
    typeof body.arabicText === "string" ? body.arabicText.trim().slice(0, 4000) : "";

  if (!verseKey || !isValidVerseKey(verseKey)) {
    return NextResponse.json(
      { ok: false, error: "Missing or invalid verseKey" },
      { status: 400 }
    );
  }

  if (!translationPlain && !arabicText) {
    return NextResponse.json(
      { ok: false, error: "Need translation or Arabic text for context" },
      { status: 400 }
    );
  }

  const apiKey = process.env.OPENAI_API_KEY?.trim();

  if (!apiKey) {
    const apply = generateApplySuggestionsOffline({
      verseKey,
      translationPlain: translationPlain || arabicText.slice(0, 2000),
    });
    return NextResponse.json({
      ok: true,
      apply,
      source: "offline" as const,
    });
  }

  const userPrompt = `You are helping a Muslim reader apply ONE specific Quranic verse to their life.

Verse key: ${verseKey}
${arabicText ? `Arabic (Uthmani-style, for context — do not translate unless needed):\n${arabicText}\n` : ""}
English meaning / translation (main context):\n${translationPlain || "(translation unavailable — infer carefully from verse key and Arabic only)"}

Generate THREE distinct, practical suggestions that are directly tied to THIS verse's themes and wording — not generic Islamic advice.

1. action_today — One concrete thing they can do today (specific behaviour).
2. internal_reflection — One honest self-question or heart-check prompted by this verse.
3. long_term_habit — One sustainable habit or rhythm that embodies this verse over weeks/months.

Requirements:
- Each item must clearly reflect THIS verse's content; avoid clichés that could apply to any ayah.
- Tone: warm, sincere, accessible English. No sectarian controversy.
- Vary your phrasing from any previous reply — be creative but faithful to the verse.

Respond with ONLY valid JSON (no markdown) in this exact shape:
{"action_today":"...","internal_reflection":"...","long_term_habit":"..."}`;

  try {
    const res = await fetch(OPENAI_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_APPLY_MODEL?.trim() || "gpt-4o-mini",
        temperature: 0.85,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You output only valid JSON objects. Keys: action_today, internal_reflection, long_term_habit. Values are concise English strings (2–4 sentences max each).",
          },
          { role: "user", content: userPrompt },
        ],
      }),
      signal: AbortSignal.timeout(45_000),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("OpenAI verse-apply error:", res.status, errText);
      const apply = generateApplySuggestionsOffline({ verseKey, translationPlain });
      return NextResponse.json({
        ok: true,
        apply,
        source: "offline_fallback" as const,
      });
    }

    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const raw = data.choices?.[0]?.message?.content?.trim();
    if (!raw) {
      const apply = generateApplySuggestionsOffline({ verseKey, translationPlain });
      return NextResponse.json({
        ok: true,
        apply,
        source: "offline_fallback" as const,
      });
    }

    let parsed: ApplyJson;
    try {
      parsed = JSON.parse(raw) as ApplyJson;
    } catch {
      const apply = generateApplySuggestionsOffline({ verseKey, translationPlain });
      return NextResponse.json({
        ok: true,
        apply,
        source: "offline_fallback" as const,
      });
    }

    const action = String(parsed.action_today ?? "").trim();
    const reflection = String(parsed.internal_reflection ?? "").trim();
    const habit = String(parsed.long_term_habit ?? "").trim();

    if (!action || !reflection || !habit) {
      const apply = generateApplySuggestionsOffline({ verseKey, translationPlain });
      return NextResponse.json({
        ok: true,
        apply,
        source: "offline_fallback" as const,
      });
    }

    return NextResponse.json({
      ok: true,
      apply: {
        action_today: action,
        internal_reflection: reflection,
        long_term_habit: habit,
      },
      source: "openai" as const,
    });
  } catch (e) {
    console.error("verse-apply route:", e);
    const apply = generateApplySuggestionsOffline({ verseKey, translationPlain });
    return NextResponse.json({
      ok: true,
      apply,
      source: "offline_fallback" as const,
    });
  }
}
