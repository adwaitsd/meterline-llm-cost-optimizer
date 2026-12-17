import type { ModelOption } from "@/types/workload";

export const PRICING_CHECKED = "2026-12-17";

export const MODEL_CATALOG: ModelOption[] = [
  {
    id: "openai-gpt-63-astra", provider: "OpenAI", name: "GPT-6.3 Astra", apiModelId: "gpt-6.3-astra",
    inputPerMillion: 8, outputPerMillion: 40, cacheReadPerMillion: 0.4, cacheWritePerMillion: 10,
    batchDiscount: 0.5,
    taskTiers: { chat: "frontier", classification: "frontier", summarisation: "frontier", code: "frontier", rag: "frontier", agentic: "frontier" },
    note: "Highest-capability option in this catalog; use when errors are expensive.",
    sourceUrl: "https://developers.openai.com/api/docs/pricing", priceChecked: PRICING_CHECKED
  },
  {
    id: "openai-gpt-62-sol", provider: "OpenAI", name: "GPT-6.2 Sol", apiModelId: "gpt-6.2-sol",
    inputPerMillion: 2, outputPerMillion: 10, cacheReadPerMillion: 0.1, cacheWritePerMillion: 2.5,
    batchDiscount: 0.5,
    taskTiers: { chat: "balanced", classification: "balanced", summarisation: "balanced", code: "balanced", rag: "balanced", agentic: "balanced" },
    note: "Balanced general-purpose option with substantially lower rates than Astra.",
    sourceUrl: "https://developers.openai.com/api/docs/pricing", priceChecked: PRICING_CHECKED
  },
  {
    id: "openai-gpt-6-luna", provider: "OpenAI", name: "GPT-6 Luna", apiModelId: "gpt-6-luna",
    inputPerMillion: 0.1, outputPerMillion: 0.5, cacheReadPerMillion: 0.01, cacheWritePerMillion: 0.125,
    batchDiscount: 0.5,
    taskTiers: { chat: "efficient", classification: "efficient", summarisation: "efficient" },
    note: "Low-cost model for bounded language tasks; not treated as a safe default for code or agents.",
    sourceUrl: "https://developers.openai.com/api/docs/pricing", priceChecked: PRICING_CHECKED
  },
  {
    id: "anthropic-fable-52", provider: "Anthropic", name: "Claude Fable 5.2", apiModelId: "claude-fable-5-2",
    inputPerMillion: 8, outputPerMillion: 40, cacheReadPerMillion: 0.2, cacheWritePerMillion: 10,
    batchDiscount: 0.5,
    taskTiers: { chat: "frontier", classification: "frontier", summarisation: "frontier", code: "frontier", rag: "frontier", agentic: "frontier" },
    note: "High-end option described for demanding reasoning and long-horizon agentic work.",
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing", priceChecked: PRICING_CHECKED
  },
  {
    id: "anthropic-opus-55", provider: "Anthropic", name: "Claude Opus 5.5", apiModelId: "claude-opus-5-5",
    inputPerMillion: 4, outputPerMillion: 20, cacheReadPerMillion: 0.2, cacheWritePerMillion: 5,
    batchDiscount: 0.5,
    taskTiers: { chat: "frontier", classification: "frontier", summarisation: "frontier", code: "frontier", rag: "frontier", agentic: "frontier" },
    note: "Higher-capability model positioned for long-running coding and knowledge work.",
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing", priceChecked: PRICING_CHECKED
  },
  {
    id: "anthropic-sonnet-55", provider: "Anthropic", name: "Claude Sonnet 5.5", apiModelId: "claude-sonnet-5-5",
    inputPerMillion: 2, outputPerMillion: 10, cacheReadPerMillion: 0.1, cacheWritePerMillion: 2.5,
    batchDiscount: 0.5,
    taskTiers: { chat: "balanced", classification: "balanced", summarisation: "balanced", code: "balanced", rag: "balanced", agentic: "balanced" },
    note: "Middle option described by Anthropic as a strong speed and intelligence balance.",
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing", priceChecked: PRICING_CHECKED
  },
  {
    id: "anthropic-haiku-55", provider: "Anthropic", name: "Claude Haiku 5.5", apiModelId: "claude-haiku-5-5",
    inputPerMillion: 0.1, outputPerMillion: 0.5, cacheReadPerMillion: 0.01, cacheWritePerMillion: 0.125,
    batchDiscount: 0.5,
    taskTiers: { chat: "efficient", classification: "efficient", summarisation: "efficient" },
    note: "Low-latency, high-volume model for classification, extraction and routing-style work.",
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing", priceChecked: PRICING_CHECKED
  },
  {
    id: "google-gemini-31-pro", provider: "Google", name: "Gemini 3.1 Pro Preview", apiModelId: "gemini-3.1-pro-preview",
    inputPerMillion: 2, outputPerMillion: 12, cacheReadPerMillion: 0.2, cacheWritePerMillion: 2,
    batchDiscount: 0.5,
    taskTiers: { chat: "frontier", classification: "frontier", summarisation: "frontier", code: "frontier", rag: "frontier", agentic: "frontier" },
    note: "Pro preview model documented for multimodal understanding and agentic capability. Preview status is a production risk.",
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing", priceChecked: PRICING_CHECKED,
    pricingNote: "Standard paid tier, prompts up to 200K tokens. Above 200K, the provider rate changes."
  },
  {
    id: "google-gemini-38-flash", provider: "Google", name: "Gemini 3.8 Flash", apiModelId: "gemini-3.8-flash",
    inputPerMillion: 0.75, outputPerMillion: 3.75, cacheReadPerMillion: 0.075, cacheWritePerMillion: 0.75,
    batchDiscount: 0.5,
    taskTiers: { chat: "balanced", classification: "balanced", summarisation: "balanced", code: "balanced", rag: "balanced", agentic: "balanced" },
    note: "Flash model described for software engineering, agents and complex workflows.",
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing", priceChecked: PRICING_CHECKED,
    pricingNote: "Introductory paid-tier rates apply through 2026-12-31; rates increase on 2027-01-01."
  },
  {
    id: "google-gemini-31-flash-lite", provider: "Google", name: "Gemini 3.1 Flash-Lite", apiModelId: "gemini-3.1-flash-lite",
    inputPerMillion: 0.25, outputPerMillion: 1.5, cacheReadPerMillion: 0.025, cacheWritePerMillion: 0.25,
    batchDiscount: 0.5,
    taskTiers: { chat: "efficient", classification: "efficient", summarisation: "efficient" },
    note: "Cost-focused option documented for high-volume agentic tasks and simple data processing.",
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing", priceChecked: PRICING_CHECKED
  },
  {
    id: "mistral-large-4", provider: "Mistral", name: "Mistral Large 4", apiModelId: "mistral-large-4",
    inputPerMillion: 0.7, outputPerMillion: 2.1, cacheReadPerMillion: 0.07, cacheWritePerMillion: 0.7,
    batchDiscount: 0,
    taskTiers: { chat: "frontier", classification: "frontier", summarisation: "frontier", code: "frontier", rag: "frontier", agentic: "frontier" },
    note: "Generalist model listed for reasoning, coding, tool use and agentic tasks.",
    sourceUrl: "https://docs.mistral.ai/inference/pricing", priceChecked: PRICING_CHECKED
  },
  {
    id: "mistral-small-4", provider: "Mistral", name: "Mistral Small 4", apiModelId: "mistral-small-4",
    inputPerMillion: 0.15, outputPerMillion: 0.6,
    batchDiscount: 0,
    taskTiers: { chat: "balanced", classification: "balanced", summarisation: "balanced", code: "balanced", rag: "balanced", agentic: "balanced" },
    note: "Lower-cost generalist suitable for routine workloads after evaluation.",
    sourceUrl: "https://docs.mistral.ai/inference/pricing", priceChecked: PRICING_CHECKED
  },
  {
    id: "mistral-ministral-3b", provider: "Mistral", name: "Ministral 3 (3B)", apiModelId: "ministral-3-3b",
    inputPerMillion: 0.1, outputPerMillion: 0.1,
    batchDiscount: 0,
    taskTiers: { chat: "efficient", classification: "efficient", summarisation: "efficient" },
    note: "Small model priced for narrow, high-volume language operations; validate quality on your data.",
    sourceUrl: "https://docs.mistral.ai/inference/pricing", priceChecked: PRICING_CHECKED
  },
  {
    id: "deepseek-v4-pro-reasoning", provider: "DeepSeek", name: "DeepSeek V4-Pro (thinking mode)", apiModelId: "deepseek-v4-pro",
    inputPerMillion: 0.66, outputPerMillion: 1.98, cacheReadPerMillion: 0.022, cacheWritePerMillion: 0.66,
    batchDiscount: 0,
    taskTiers: { chat: "frontier", classification: "frontier", summarisation: "frontier", code: "frontier", rag: "frontier", agentic: "frontier" },
    note: "Same Pro endpoint with thinking enabled. Tier is a task-fit judgment, not a separate price SKU.",
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/", priceChecked: PRICING_CHECKED,
    pricingNote: "Off-peak rates shown. Peak rates are double for the provider-defined UTC windows."
  },
  {
    id: "deepseek-v4-pro-direct", provider: "DeepSeek", name: "DeepSeek V4-Pro (non-thinking mode)", apiModelId: "deepseek-v4-pro",
    inputPerMillion: 0.66, outputPerMillion: 1.98, cacheReadPerMillion: 0.022, cacheWritePerMillion: 0.66,
    batchDiscount: 0,
    taskTiers: { chat: "balanced", classification: "balanced", summarisation: "balanced", code: "balanced", rag: "balanced" },
    note: "Same Pro endpoint with thinking disabled; no separate API price is listed.",
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/", priceChecked: PRICING_CHECKED,
    pricingNote: "This is a mode variation, not a distinct model SKU."
  },
  {
    id: "deepseek-v41-flash", provider: "DeepSeek", name: "DeepSeek V4.1 Flash", apiModelId: "deepseek-flash",
    inputPerMillion: 0.15, outputPerMillion: 0.6, cacheReadPerMillion: 0.003, cacheWritePerMillion: 0.15,
    batchDiscount: 0,
    taskTiers: { chat: "efficient", classification: "efficient", summarisation: "efficient", rag: "efficient" },
    note: "High-volume workhorse; rates vary by peak/off-peak schedule and cached-prefix hits.",
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/", priceChecked: PRICING_CHECKED,
    pricingNote: "Off-peak rates shown. Peak rates are double for the provider-defined UTC windows."
  },
  {
    id: "groq-gpt-oss-120b", provider: "Groq", name: "GPT-OSS 120B", apiModelId: "openai/gpt-oss-120b",
    inputPerMillion: 0.33, outputPerMillion: 0.71,
    batchDiscount: 0,
    taskTiers: { chat: "frontier", classification: "frontier", summarisation: "frontier", code: "frontier", rag: "frontier", agentic: "frontier" },
    note: "Open-weight model with reasoning and tool-use capability; hosted on Groq.",
    sourceUrl: "https://console.groq.com/docs/models", priceChecked: PRICING_CHECKED
  },
  {
    id: "groq-qwen-38-27b", provider: "Groq", name: "Qwen 3.8 27B (preview)", apiModelId: "qwen/qwen3.8-27b",
    inputPerMillion: 0.8, outputPerMillion: 4,
    batchDiscount: 0,
    taskTiers: { chat: "balanced", classification: "balanced", summarisation: "balanced", code: "balanced", rag: "balanced" },
    note: "Preview open-weight hosted option; validate stability and quality before production use.",
    sourceUrl: "https://console.groq.com/docs/models", priceChecked: PRICING_CHECKED
  },
  {
    id: "groq-gpt-oss-20b", provider: "Groq", name: "GPT-OSS 20B", apiModelId: "openai/gpt-oss-20b",
    inputPerMillion: 0.17, outputPerMillion: 0.36,
    batchDiscount: 0,
    taskTiers: { chat: "efficient", classification: "efficient", summarisation: "efficient" },
    note: "Smaller open-weight hosted option for constrained, high-volume tasks.",
    sourceUrl: "https://console.groq.com/docs/models", priceChecked: PRICING_CHECKED
  }
];

export function getModel(modelId: string): ModelOption | undefined {
  return MODEL_CATALOG.find((model) => model.id === modelId);
}

export function getProviderModels(provider: string): ModelOption[] {
  return MODEL_CATALOG.filter((model) => model.provider === provider);
}
