import { NextRequest, NextResponse } from "next/server";
import { MODEL_CATALOG } from "@/lib/pricing";
import { IntakeOutputSchema, IntakeRequestSchema } from "@/lib/validation";
import { enforceRateLimit, RateLimitError, reserveDailyLlmBudget } from "@/lib/server-guards";

export const runtime = "nodejs";

const MAX_INPUT_CHARS = 10_000;
const MAX_OUTPUT_TOKENS = 1_000;
const PER_CALL_RESERVATION_USD = 0.01;

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message, manualFallback: true }, { status });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsedRequest = IntakeRequestSchema.safeParse(body);
    if (!parsedRequest.success) {
      return errorResponse("Enter a workload description between 10 and 10,000 characters.", 400);
    }
    if (parsedRequest.data.description.length > MAX_INPUT_CHARS) {
      return errorResponse("The workload description is too long. Use the manual form or shorten it.", 413);
    }

    if (!process.env.OPENAI_API_KEY) {
      return errorResponse("AI intake is not configured. You can continue with the manual workload form.", 503);
    }

    await enforceRateLimit(request, "intake", 12, 300);
    await reserveDailyLlmBudget(PER_CALL_RESERVATION_USD);

    const catalogSummary = MODEL_CATALOG.map((model) => ({
      id: model.id,
      provider: model.provider,
      name: model.name,
      apiModelId: model.apiModelId
    }));

    const systemPrompt = `You extract LLM API workloads into strict JSON. Do not calculate costs or recommend savings. Never invent exact token counts without marking them as inferred. Return only a JSON object matching this shape: {"lines":[{"name":"string","provider":"OpenAI|Anthropic|Google|Mistral|DeepSeek|Groq","modelId":"one catalog id","requestsPerMonth":number,"inputTokens":number,"outputTokens":number,"taskType":"chat|classification|summarisation|code|rag|agentic","qualityRequirement":"frontier|balanced|cheapest","repeatedPrefixShare":number from 0 to 1,"batchEligibleShare":number from 0 to 1,"inferredFields":["field names"]}],"notes":["short assumptions"]}. Include 1 to 8 workload lines. Values must be positive integers for request and token counts. If a number is unknown, use conservative explicit estimates and include its field name in inferredFields. Use the nearest current model from this catalog only. Default unknown task to chat, unknown quality to balanced, unknown repeated-prefix share to 0, unknown batch share to 0. Never guess a provider based only on a generic phrase such as 'frontier model'; add a note if the provider/model is unclear. The catalog is: ${JSON.stringify(catalogSummary)}`;

    const providerResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-6-luna",
        max_completion_tokens: MAX_OUTPUT_TOKENS,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: parsedRequest.data.description }
        ]
      }),
      signal: AbortSignal.timeout(18_000)
    });

    if (!providerResponse.ok) {
      return errorResponse("AI intake could not complete. Your description has not been used for a calculation; continue manually.", 502);
    }

    const providerJson = await providerResponse.json() as {
      choices?: Array<{ message?: { content?: string | null } }>;
    };
    const content = providerJson.choices?.[0]?.message?.content;
    if (!content) return errorResponse("AI intake returned an empty response. Continue with the manual form.", 502);

    let decoded: unknown;
    try {
      decoded = JSON.parse(content);
    } catch {
      return errorResponse("AI intake returned invalid JSON. Continue with the manual form.", 502);
    }

    const validated = IntakeOutputSchema.safeParse(decoded);
    if (!validated.success) {
      return errorResponse("AI intake returned fields that did not pass validation. Continue with the manual form.", 502);
    }
    const catalogMismatch = validated.data.lines.some((line) => {
      const listed = MODEL_CATALOG.find((model) => model.id === line.modelId);
      return !listed || listed.provider !== line.provider;
    });
    if (catalogMismatch) {
      return errorResponse("AI intake selected a model outside the checked catalog. Continue with the manual form.", 502);
    }

    return NextResponse.json({ ...validated.data, source: "ai-inferred" });
  } catch (error) {
    if (error instanceof RateLimitError) return errorResponse(error.message, 429);
    const message = error instanceof Error ? error.message : "Unexpected server error.";
    const status = message.includes("not configured") ? 503 : 500;
    return errorResponse("AI intake is temporarily unavailable. Continue with the manual form.", status);
  }
}
