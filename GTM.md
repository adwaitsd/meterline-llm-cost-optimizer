# Go-to-market plan

## Target user

The first target is a **Staff Software Engineer or AI Platform Lead at a Series A or Series B B2B SaaS company with 20–200 engineers**. The company has shipped at least one user-facing LLM feature, uses two or more API model families, and spends roughly $5,000–$50,000 per month on inference. The person feels the budget pressure but does not have a dedicated inference-cost engineer.

## The moment the tool is needed

The trigger is usually a visible change: a finance review flags a rising API bill, a new customer pushes request volume up, an agentic feature increases token usage, or an engineering team is asked to reduce infrastructure cost without degrading output quality. The person searches for practical answers such as “reduce OpenAI API cost”, “Claude vs GPT API pricing”, “LLM prompt caching savings”, or “batch API pricing comparison”. They do not want another generic model leaderboard. They want to enter their own request volume and receive a defensible estimate.

## Where to reach them

The initial distribution plan is entirely organic. Publish useful teardown posts and invite feedback in Hacker News (Show HN and relevant discussion threads), Reddit communities such as r/LocalLLaMA and r/MachineLearning, provider developer forums, and engineering newsletters that accept practical guest posts. The founder should also post one transparent build note and one real workload walkthrough on X and LinkedIn. Every post should share a real calculation, its assumptions and the limitations rather than a generic “save 80%” claim.

## First 100 users in 30 days

**Days 1–7:** ship the working calculator, write a technical explainer on cache and batch math, prepare two example workloads, and ask five engineers to review the assumptions. Do not use invented interviews or fabricated savings screenshots.

**Days 8–14:** publish a Show HN post and two community write-ups. Respond to comments with the calculation details. Ask readers to share one anonymised workload pattern, not API keys or prompt contents. Target 25 completed estimates.

**Days 15–21:** publish a provider-by-provider pricing update and a short demo video. Offer to review five anonymised workloads in public with permission. Ask users which fields were difficult to estimate. Target another 35 completed estimates and 10 email saves.

**Days 22–30:** release a transparent “what changed this month” post, share three real use cases only with written permission, and ask early users to forward a report to one platform engineer. Target 40 more completed estimates. Total target: 100 completed reports, 25 saved reports, 8 qualified calls and two paid-customer opportunities.

## One distribution channel only Meterline can use

Meterline's gateway can observe routing and usage patterns for customers who have explicitly opted in to a cost audit. It can produce a private, account-specific report from aggregate token volumes, model mix and cache-hit rates without exporting prompt content. A generic calculator cannot see that first-party telemetry. This should be an opt-in, clearly permissioned channel and should never expose one customer's data to another.

## What a good week one looks like

A reasonable first-week signal is 50 qualified visitors, 20 completed workload estimates, 5 report saves, 3 conversations with people who actually pay LLM API invoices, and one user returning with a corrected workload. A high visit count with few completed estimates means the form is too hard. Many completed estimates but no saves means the result is not trusted or useful enough. The early objective is validated usage and clear learning, not daily active users or vanity impressions.
