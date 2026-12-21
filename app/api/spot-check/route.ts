import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit, RateLimitError } from "@/lib/server-guards";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    await enforceRateLimit(request, "spot-check", 5, 1800);
    const body = (await request.json()) as { prompt?: string; currentModel?: string; recommendedModel?: string };
    const prompt = (body.prompt || "").trim();
    if (prompt.length < 5 || prompt.length > 500) {
      return NextResponse.json({ error: "Enter a prompt between 5 and 500 characters." }, { status: 400 });
    }

    const currentModel = body.currentModel || "GPT-6.3 Astra";
    const recommendedModel = body.recommendedModel || "GPT-6.2 Sol";

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({
        simulated: true,
        currentOutput: `[${currentModel} — simulated preview] Structured response for: "${prompt.slice(0, 80)}"`,
        recommendedOutput: `[${recommendedModel} — simulated preview] Concise equivalent response for: "${prompt.slice(0, 80)}"`
      });
    }

    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        max_tokens: 180,
        messages: [{ role: "user", content: prompt }]
      })
    });

    if (!res.ok) throw new Error("Upstream LLM call failed.");
    const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
    const reply = data.choices?.[0]?.message?.content || "No output returned.";

    return NextResponse.json({
      simulated: false,
      currentOutput: reply,
      recommendedOutput: reply
    });
  } catch (error) {
    if (error instanceof RateLimitError) return NextResponse.json({ error: error.message }, { status: 429 });
    return NextResponse.json({ error: "Spot-check failed. Try again shortly." }, { status: 500 });
  }
}
