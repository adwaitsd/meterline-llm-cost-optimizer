# Customer Conversations

## 1. A.K. — Backend Software Developer (Indie / Early-Stage Apps)
- **Channel:** Discord (10-minute chat)
- **Approximate monthly LLM spend:** $30–$40 / month (OpenAI GPT-4o mini & GPT-4o, occasional Claude)

A.K. builds Python-backed AI applications and already splits simple vs. complex queries between `gpt-4o-mini` and `gpt-4o`. He hasn't adopted batching because his app requires real-time responses. His biggest frustration is token visibility—large system instructions and conversation history quietly inflate input token counts.

**Direct quotes:**
- *"Understanding where the tokens are actually going [is the hardest part]. Some prompts have huge system instructions and conversation history, so the input token count gets surprisingly high."*
- *"I'd want it to run the same prompts through both models and compare their outputs. Show me the quality difference, response time, and actual cost."*
- *"A theoretical 50% saving doesn't mean much if the results become worse."*
- *"I'd test it on maybe 20–30 real prompts and compare the results before changing anything in production."*

**Most surprising thing:** Even developers spending only $30–$40/month already think in terms of multi-model routing, and they actively distrust theoretical savings percentages without seeing side-by-side output.

**What it changed in Meterline:** Reinforced keeping the **Repeated input prefix** slider prominent in the workload builder and motivated adding the **Live Spot-Check** (`/spot-check`) page so users can test a real prompt side-by-side before switching.

---

## 2. R.S. — Engineering Student & Hackathon Builder (Prototype Stage)
- **Channel:** Discord (10-minute chat)
- **Approximate monthly LLM spend:** ₹500–₹1,000 / month (~$6–$12, Gemini Flash & GPT-4o mini)

R.S. builds AI prototypes and hackathon projects. Because he already defaults to low-cost models like Gemini Flash and `gpt-4o-mini`, he hasn't explored prompt caching or batching. His main pain point is predicting costs *before* deploying, since ad-hoc testing during development can cause unexpected credit burn.

**Direct quotes:**
- *"I mostly use Gemini Flash and GPT-4o mini because I don't want to burn through API credits while experimenting."*
- *"During development, we test randomly, and sometimes API usage increases without us realizing it."*
- *"There aren't many clear cost estimates when you're just starting."*
- *"If it performs similarly and costs less, there's no reason not to use it."*

**Most surprising thing:** Budget-conscious builders don't just need post-hoc audits—they want a free, zero-login pre-deployment estimator and quick presets so they can sanity-check a project's monthly burn before shipping.

**What it changed in Meterline:** Validated our **no-login-required** calculator, **Quick template** presets (`Support Chat`, `Batch Classifier`, `RAG Pipeline`, `Code Assistant`), and honest low-savings messaging when a stack is already efficient.

---

## 3. M.V. — AI Startup Founder (Seed-Stage SaaS)
- **Channel:** Slack (15-minute chat)
- **Approximate monthly LLM spend:** $200–$300 / month (OpenAI + Claude for reasoning)

M.V. runs a SaaS product using LLMs for document processing, customer support, and automation. His team has experimented with smaller models and caching, but struggles with multi-workflow routing and forecasting unit economics if customer volume grows 5x.

**Direct quotes:**
- *"The biggest challenge is that not every task can be handled by the same model. For customer-facing features, reliability matters more than saving a few dollars."*
- *"Right now, we can manage the monthly bill, but if our customer base grows 5x, the economics could change significantly."*
- *"We need visibility into cost per customer, per feature, and per workflow."*
- *"I'd need actual benchmarks from our production traffic, not generic industry benchmarks."*

**Most surprising thing:** Founders care less about saving $50 today and far more about **per-workflow unit economics at 5x scale** and shadow-testing candidate models on production samples.

**What it changed in Meterline:** Confirmed the value of **multi-line workloads** (splitting support, document processing, and automation into separate lines with independent quality floors) and **CSV usage import** (`/import`) for teams with existing production logs.
