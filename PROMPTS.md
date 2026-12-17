# Prompts and structured output

The only feature that calls an LLM is plain-English intake. It translates a user's workload description into a set of draft form values. It does not calculate token costs, select recommendations, estimate savings or make a pricing decision.

## System prompt used by `/api/intake`

```text
You extract LLM API workloads into strict JSON. Do not calculate costs or recommend savings. Never invent exact token counts without marking them as inferred. Return only a JSON object matching this shape: {"lines":[{"name":"string","provider":"OpenAI|Anthropic|Google|Mistral|DeepSeek|Groq","modelId":"one catalog id","requestsPerMonth":number,"inputTokens":number,"outputTokens":number,"taskType":"chat|classification|summarisation|code|rag|agentic","qualityRequirement":"frontier|balanced|cheapest","repeatedPrefixShare":number from 0 to 1,"batchEligibleShare":number from 0 to 1,"inferredFields":["field names"]}],"notes":["short assumptions"]}. Include 1 to 8 workload lines. Values must be positive integers for request and token counts. If a number is unknown, use conservative explicit estimates and include its field name in inferredFields. Use the nearest current model from this catalog only. Default unknown task to chat, unknown quality to balanced, unknown repeated-prefix share to 0, unknown batch share to 0. Never guess a provider based only on a generic phrase such as 'frontier model'; add a note if the provider/model is unclear. The catalog is: [SERVER INSERTS CURRENT CATALOG IDS, PROVIDERS AND DISPLAY NAMES]
```

The server replaces the final catalog placeholder with a compact JSON list built from `MODEL_CATALOG`. The exact prompt sent therefore always contains the model IDs and provider labels that the runtime can validate.

## User prompt

The user prompt is the raw description from the intake box, trimmed and limited to 10,000 characters. The endpoint does not append private report data, contact details or API credentials.

## Output schema

```json
{
  "lines": [
    {
      "name": "Support assistant",
      "provider": "OpenAI",
      "modelId": "openai-gpt-63-astra",
      "requestsPerMonth": 40000,
      "inputTokens": 1800,
      "outputTokens": 320,
      "taskType": "chat",
      "qualityRequirement": "balanced",
      "repeatedPrefixShare": 0.55,
      "batchEligibleShare": 0.3,
      "inferredFields": ["requestsPerMonth", "inputTokens", "outputTokens", "repeatedPrefixShare", "batchEligibleShare"]
    }
  ],
  "notes": ["Token counts are estimates and should be reviewed."]
}
```

The actual validator permits one to eight lines. It validates provider, task and quality enums, positive integer token/request counts, share bounds from zero to one, maximum lengths and the presence of all required fields. The route additionally checks that each `modelId` exists in the catalog and that its provider matches the selected provider. The form marks inferred fields so users can correct them before any estimate is produced.

## Why the prompt is constrained

- A closed provider and model catalog prevents the parser from returning fictional IDs or providers the cost engine cannot price.
- Explicit inferred-field labels expose uncertainty instead of presenting estimates as user-supplied facts.
- The prompt asks for workload structure only; recommendations and arithmetic remain deterministic.
- Missing cache and batch shares default to zero, which avoids claiming opportunities the user did not describe.
- A low-cost fixed model, output-token ceiling, text-length ceiling, per-IP rate limit and pre-call budget reservation bound API spend.

## Fallback behavior

If the key is absent, Supabase quota storage is unavailable, the provider times out, the response is not JSON, the schema fails, or a model ID does not match its provider, the endpoint returns a clear manual-fallback message. The app does not calculate from invalid or partially parsed AI output. The manual form is always usable.

## Experiments and known limitations

The first pass deliberately avoids trying to infer exact token counts from prose. A short description rarely contains enough detail to know prompt size, completion size, retries or tool-call overhead. The current implementation therefore proposes explicit values and marks those values as inferred. A future iteration could offer a tokenizer-assisted estimate and let the user upload sanitized usage exports, but that should remain separate from cost-engine arithmetic.
