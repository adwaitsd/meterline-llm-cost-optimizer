# Model quality tiers by task type

These tiers are screening heuristics for the calculator. They are not benchmark scores and do not claim model equivalence. A candidate model should pass a workload-specific evaluation set before production traffic is moved.

## Tier definitions

- **Frontier:** keep for high-consequence work, hard reasoning, complex coding, long-horizon or multi-step agent behavior. Higher spend is expected.
- **Balanced:** plausible default for production workloads where quality matters but every request does not need the most capable model. Validate with task-specific tests.
- **Efficient:** intended for narrow, repeatable, high-volume tasks such as classification, extraction, short summarisation and simple chat. Do not assume it can replace a higher-tier model for complex code or agent tasks.

## Task matrix

| Model | Chat | Classification / extraction | Summarisation | Code generation | RAG / Q&A | Agentic / multi-step |
| --- | --- | --- | --- | --- | --- | --- |
| GPT-6.3 Astra | Frontier | Frontier | Frontier | Frontier | Frontier | Frontier |
| GPT-6.2 Sol | Balanced | Balanced | Balanced | Balanced | Balanced | Balanced |
| GPT-6 Luna | Efficient | Efficient | Efficient | Not placed | Not placed | Not placed |
| Claude Fable 5.2 | Frontier | Frontier | Frontier | Frontier | Frontier | Frontier |
| Claude Opus 5.5 | Frontier | Frontier | Frontier | Frontier | Frontier | Frontier |
| Claude Sonnet 5.5 | Balanced | Balanced | Balanced | Balanced | Balanced | Balanced |
| Claude Haiku 5.5 | Efficient | Efficient | Efficient | Not placed | Not placed | Not placed |
| Gemini 3.1 Pro Preview | Frontier | Frontier | Frontier | Frontier | Frontier | Frontier |
| Gemini 3.8 Flash | Balanced | Balanced | Balanced | Balanced | Balanced | Balanced |
| Gemini 3.1 Flash-Lite | Efficient | Efficient | Efficient | Not placed | Not placed | Not placed |
| Mistral Large 4 | Frontier | Frontier | Frontier | Frontier | Frontier | Frontier |
| Mistral Small 4 | Balanced | Balanced | Balanced | Balanced | Balanced | Balanced |
| Ministral 3 3B | Efficient | Efficient | Efficient | Not placed | Not placed | Not placed |
| DeepSeek V4-Pro, thinking | Frontier | Frontier | Frontier | Frontier | Frontier | Frontier |
| DeepSeek V4-Pro, non-thinking | Balanced | Balanced | Balanced | Balanced | Balanced | Not placed |
| DeepSeek V4.1 Flash | Efficient | Efficient | Efficient | Not placed | Efficient | Not placed |
| GPT-OSS 120B on Groq | Frontier | Frontier | Frontier | Frontier | Frontier | Frontier |
| Qwen 3.8 27B preview on Groq | Balanced | Balanced | Balanced | Balanced | Balanced | Not placed |
| GPT-OSS 20B on Groq | Efficient | Efficient | Efficient | Not placed | Not placed | Not placed |

## Evidence and judgment

Each model's provider and API price is linked in `PRICING_SOURCES.md`. The tier placements use provider model descriptions as evidence for intended positioning, supplemented by public model comparisons and methodology references:

- [Artificial Analysis benchmarking methodology](https://artificialanalysis.ai/methodology/) explains how independent intelligence, price and performance benchmarks are constructed and what they measure.
- [LMArena Leaderboard](https://lmarena.ai/leaderboard) provides a public human-preference comparison across model families. Arena preference is useful context but does not directly measure a customer's task-specific accuracy.
- [OpenAI model and pricing documentation](https://developers.openai.com/api/docs/pricing) provides current model names and pricing. The placement of GPT-6.2 Sol as balanced and GPT-6 Luna as efficient is a product judgment based on the model-family positioning and rate structure.
- [Anthropic model pricing documentation](https://platform.claude.com/docs/en/about-claude/pricing) describes Claude Fable 5.2 for demanding reasoning and long-horizon agentic tasks, Opus 5.5 for long-running agentic coding and knowledge work, Sonnet 5.5 as the speed/intelligence balance, and Haiku 5.5 for high-volume, latency-sensitive tasks.
- [Gemini Developer API pricing and model descriptions](https://ai.google.dev/gemini-api/docs/pricing) describes Gemini 3.1 Pro for multimodal and agentic work, Gemini 3.8 Flash for engineering and agent workflows, and Gemini 3.1 Flash-Lite for high-volume agentic tasks and simple data processing.
- [Mistral model pricing](https://docs.mistral.ai/inference/pricing) groups Large 4 as a generalist model for reasoning, coding, tool use and agentic tasks, Small 4 as a lower-cost generalist option, and Ministral 3 3B as the smallest family option. Tier placement remains a task-specific judgment.
- [DeepSeek models and pricing](https://api-docs.deepseek.com/quick_start/pricing/) documents V4-Pro with thinking/non-thinking modes and V4.1 Flash. The separation into Frontier and Balanced reflects reasoning mode and is a judgment, not a distinct price or endpoint.
- [Groq supported models](https://console.groq.com/docs/models) describes GPT-OSS 120B as a flagship open-weight model with reasoning and tool capabilities, and lists GPT-OSS 20B as a smaller production option. Qwen 3.8 27B is in the preview section and is therefore marked preview in the catalog.

## Where judgment was used

1. A provider's model descriptions are not a cross-provider benchmark. The app therefore does not assign exact quality scores or claim equal performance at the same tier.
2. The Efficient tier is deliberately restricted to classification, summarisation and simple chat for most families. Some RAG, code and agent workflows may work on smaller models, but that depends heavily on retrieval quality, prompt design, tool reliability and acceptable error rates.
3. DeepSeek has two priced endpoints on the checked price page. The app exposes V4-Pro thinking and non-thinking as distinct quality profiles at the same price rather than inventing a third endpoint.
4. Groq's Llama 3.1 8B and Llama 3.3 70B are shown as contact-sales offerings, so the engine does not fabricate their price. The priced open-weight options are GPT-OSS and preview Qwen models.
5. For any real migration, compare exact prompt/task pairs, failure modes, structured-output validity, latency and human-review rate. A single public leaderboard cannot replace that evaluation.
