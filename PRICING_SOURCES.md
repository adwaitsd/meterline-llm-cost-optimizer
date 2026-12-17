# Pricing sources

All prices below are USD per one million tokens unless noted. **Checked: 2026-12-17.** The catalog uses global/standard paid rates where the provider publishes them. Every rate used in the engine is present in `lib/pricing.ts` and links to its official pricing page here.

Prices are a snapshot, not a live API lookup. Re-check them before submission and whenever the provider changes a model, promotion, context threshold or service tier.

## OpenAI

Official source: <https://developers.openai.com/api/docs/pricing>

| Catalog model | Input | Output | Cached input | Cache write | Batch |
| --- | ---: | ---: | ---: | ---: | ---: |
| GPT-6.3 Astra (`gpt-6.3-astra`) | $8.00 | $40.00 | $0.40 | $10.00 (30-minute write) | 50% lower token rate |
| GPT-6.2 Sol (`gpt-6.2-sol`) | $2.00 | $10.00 | $0.10 | $2.50 (30-minute write) | 50% lower token rate |
| GPT-6 Luna (`gpt-6-luna`) | $0.10 | $0.50 | $0.01 | $0.125 (30-minute write) | 50% lower token rate |

The official table also lists 12-hour cache write prices. The engine uses the 30-minute write rate. The Batch/Flex rate table lists half-rate token prices for the included models; the engine applies the 50% discount to the batch-eligible request share.

## Anthropic

Official source: <https://platform.claude.com/docs/en/about-claude/pricing>

| Catalog model | Input | Output | Cache read | 5-minute cache write | Batch |
| --- | ---: | ---: | ---: | ---: | ---: |
| Claude Fable 5.2 (`claude-fable-5-2`) | $8.00 | $40.00 | $0.20 | $10.00 | 50% lower token rate |
| Claude Opus 5.5 (`claude-opus-5-5`) | $4.00 | $20.00 | $0.20 | $5.00 | 50% lower token rate |
| Claude Sonnet 5.5 (`claude-sonnet-5-5`) | $2.00 | $10.00 | $0.10 | $2.50 | 50% lower token rate |
| Claude Haiku 5.5 (`claude-haiku-5-5`) | $0.10 | $0.50 | $0.01 | $0.125 | 50% lower token rate |

Haiku 5.5 has higher per-token prices for prompts over 100,000 tokens. The calculator does not currently split a workload around that threshold; use this estimate only for lines whose average input prompt is at or below 100,000 tokens. Anthropic's Batch API documents a 50% discount on input and output tokens. Cache write and cache read prices are model-specific; the engine uses the 5-minute cache write price.

## Google Gemini Developer API

Official source: <https://ai.google.dev/gemini-api/docs/pricing>

| Catalog model | Input | Output | Cached input | Batch |
| --- | ---: | ---: | ---: | ---: |
| Gemini 3.1 Pro Preview (`gemini-3.1-pro-preview`) | $2.00 | $12.00 | $0.20 | 50% lower token rate |
| Gemini 3.8 Flash (`gemini-3.8-flash`) | $0.75 | $3.75 | $0.075 | 50% lower token rate |
| Gemini 3.1 Flash-Lite (`gemini-3.1-flash-lite`) | $0.25 | $1.50 | $0.025 | 50% lower token rate |

Gemini 3.8 Flash's listed paid-tier introductory prices are valid through 2026-12-31. The same official pricing page lists $1.50 input / $7.50 output and $0.15 cached input starting 2027-01-01. Update `lib/pricing.ts` after the promotional period. The Pro model has different rates above 200K input tokens. Context-cache storage charges are not included. Google documents a 50% cost reduction for the paid-tier Batch API.

## Mistral

Official source: <https://docs.mistral.ai/inference/pricing>

| Catalog model | Input | Output | Cached input | Batch |
| --- | ---: | ---: | ---: | --- |
| Mistral Large 4 (`mistral-large-4`) | $0.70 | $2.10 | $0.07 | No fixed discount assumed |
| Mistral Small 4 (`mistral-small-4`) | $0.15 | $0.60 | Not listed | No fixed discount assumed |
| Ministral 3 3B (`ministral-3-3b`) | $0.10 | $0.10 | Not listed | No fixed discount assumed |

The calculator does not invent a cache price for Mistral Small 4 or Ministral 3 3B. Mistral's published table lists a cached-input price for Large 4; the engine applies regular input pricing to non-cache reads. The engine does not assume a Mistral batch discount because the published rate table does not provide a single fixed percentage for these entries.

## DeepSeek

Official source: <https://api-docs.deepseek.com/quick_start/pricing/>

| Catalog model / mode | Input miss, off-peak | Output, off-peak | Cache hit, off-peak | Batch |
| --- | ---: | ---: | ---: | --- |
| DeepSeek V4-Pro, thinking mode (`deepseek-v4-pro`) | $0.66 | $1.98 | $0.022 | No published fixed discount assumed |
| DeepSeek V4-Pro, non-thinking mode (`deepseek-v4-pro`) | $0.66 | $1.98 | $0.022 | No published fixed discount assumed |
| DeepSeek V4.1 Flash (`deepseek-flash`) | $0.15 | $0.60 | $0.003 | No published fixed discount assumed |

DeepSeek's published catalog lists two priced endpoint models. The two V4-Pro entries in the app represent thinking and non-thinking modes of the same model ID, at the same published price. This is not a third distinct model SKU. The table shows off-peak pricing. DeepSeek doubles input miss, cache-hit and output rates during provider-defined peak windows (01:00–04:00 and 06:00–10:00 UTC, Monday to Friday, excluding Chinese public holidays). The calculator uses off-peak rates and states that limitation in every report.

## Groq-hosted open-weight models

Official source: <https://console.groq.com/docs/models>

| Catalog model | Input | Output | Cache | Batch |
| --- | ---: | ---: | --- | --- |
| OpenAI GPT-OSS 120B (`openai/gpt-oss-120b`) | $0.33 | $0.71 | No rate listed | No fixed discount assumed |
| Qwen 3.8 27B preview (`qwen/qwen3.8-27b`) | $0.80 | $4.00 | No rate listed | No fixed discount assumed |
| OpenAI GPT-OSS 20B (`openai/gpt-oss-20b`) | $0.17 | $0.36 | No rate listed | No fixed discount assumed |

Groq marks GPT-OSS 120B and GPT-OSS 20B as production models with the listed token prices. Qwen 3.8 27B appears in the preview model section; it is included as a priced catalog option but should not be treated as a production-safe default. The official page lists Llama 3.1 8B and Llama 3.3 70B as contact-sales offerings, so they are not used in a per-token cost calculation.

## Calculation conventions

- Base token cost: `(monthly requests × input tokens × input price + monthly requests × output tokens × output price) / 1,000,000`.
- Caching: 85% of the user-declared repeated-prefix share is treated as cache hits; the remaining 15% uses the provider's cache-write rate when published, otherwise regular input price. Cache storage charges are excluded where they cannot be estimated from the intake fields.
- Batch: 50% applies only to the share that may wait up to 24 hours and only on provider models with a published flat 50% discount.
- DeepSeek rates are off-peak; peak hour uplift is not applied.
- The flat 20% committed-capacity reduction is a scenario assumption from the assignment, not a published Meterline price.
