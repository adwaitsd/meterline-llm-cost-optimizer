# Landing page copy

## Hero

**Headline:** Stop Overpaying for Everyday LLM Requests

**Subheadline:** Map your API workload, compare current model prices, and estimate savings from model choice, caching, batch processing and routing.

**Primary CTA:** Analyse my workload

## Mocked social proof block

**Mocked product coverage, not customer proof:** 6 provider catalogs · 19 priced model or mode options · 5 cost levers · 1 shareable report

Do not turn this block into a customer quote or imply that a named company uses Meterline. Replace this block only with verified product data or permissioned customer evidence.

## FAQ

### Is my data stored?
Your workload draft stays in your browser until you create a public report. When you create one, the report's model names, workload volumes and cost estimate are stored so the link can be opened. Email, company and role details are stored separately and are not shown on the public report. Do not paste secrets, API keys or sensitive prompt content into the intake box.

### How accurate is this?
The arithmetic is deterministic and uses the listed provider prices, but the result depends on the token counts, cache-hit rate, batch-eligible share, routing split and provider pricing snapshot you supply. Model quality tiers are screening assumptions, not a guarantee that a cheaper model will behave identically. Test candidate models on your own evaluation set before changing production traffic.

### Does the tool send my prompts to an AI model?
Only when you use the optional plain-English intake. That description is sent to a server-side LLM endpoint to extract draft workload fields. The app validates the returned JSON before using it. The cost calculation and recommendations do not call an LLM.

### Do I need an account?
No account is required to enter a workload or calculate an estimate. Email is requested only after the results are visible, when you choose to save the report or request price alerts.

### Does this guarantee that I can switch to a cheaper model?
No. It gives a ranked, price-aware shortlist and a reason for each placement. You should compare response quality, structured-output validity, latency, safety behavior and human-review rates on representative traffic before migrating.
