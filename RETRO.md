# Retrospective

**Candidate note:** These are structured response drafts, not claims about experiences that were not supplied. The initial project package was AI-assisted in this conversation. Before submission, replace bracketed text with your own verified account, include details from the work you personally completed, and keep each final response between 150 and 400 words. Do not submit any placeholder unchanged.

## 1. The hardest bug you hit, and how you found it

The hardest issue in the initial implementation was making the five savings levers reconcile without counting the same dollar twice. The first design compared each optimization independently against the original bill. That would have overstated savings when a workload received both a model downgrade and a cache discount, because the cache saving would be calculated against tokens that the model downgrade had already removed from the bill. I changed the calculation to apply each lever to the remaining spend in sequence: select a model that meets the quality floor, apply caching, apply batch pricing, apply routing, and then apply the committed-capacity assumption. I also added a test that compares the sum of sequential lever contributions with the difference between the original and final monthly estimates.

**Candidate evidence to add:** [Describe the actual failure you observed when running the app or tests. Include one concrete workload input, expected result, actual result, the debugging method you used, and the commit that fixed it.] **What I suspected:** [Fill in.] **What I tried:** [Fill in.] **What worked:** [Fill in.] The final submission should distinguish a bug found during your own testing from an implementation risk that has not yet been exercised.

## 2. A decision you reversed during the week, and what changed your mind

One architectural decision in this first implementation was to keep workload drafts in browser storage while persisting reports and leads in Supabase. The initial temptation was to persist every partially completed form state on the server. That would have added a database dependency before the visitor had received any value, increased the amount of stored user data, and forced an email or account decision too early. The revised flow keeps an unauthenticated draft in local storage and creates a server-side public report only after the visitor asks for a shareable link or email. Contact details are written to a separate leads table and never enter the public report payload.

**Candidate evidence to add:** [Identify the real decision you changed during your six-day build. Explain the original option, the information that changed your mind, and the user or engineering consequence.] **Original plan:** [Fill in.] **Evidence:** [Add a test, user comment, performance observation or provider document.] **Revised plan:** [Fill in.] **Trade-off accepted:** [State what became harder because of the change.] If you did not reverse a decision, describe the strongest alternative you considered and why you rejected it instead of inventing a reversal.

## 3. How your intake prompt evolved

The intake prompt was designed to extract structured workload values only. It explicitly prohibits cost calculation and recommendation language, restricts model IDs to the current catalog, requires inferred values to be marked, and defaults unknown cache and batch shares to zero. Those constraints reduce the risk of accepting a fluent but unusable response. The server validates the response with Zod, then checks that each model belongs to the stated provider. Invalid JSON, invalid fields, an unknown model or a provider mismatch sends the visitor back to manual entry.

**Candidate evidence to add:** [Include one exact natural-language input that broke an earlier version of your prompt. Show the old output or failure, then the exact prompt or schema change that fixed it.] **Early input:** [Paste it.] **Failure:** [Describe what was missing, confused or hallucinated.] **Change:** [Paste the revised instruction or validation rule.] **Result:** [Provide the test output or observed behavior.] The current repository includes the initial prompt version, not a verified chronology of multiple prompt experiments. Do not claim an iteration history unless you actually ran and recorded it during the week.

## 4. How you used AI coding tools, what you did not trust, and one mistake you caught

This initial code and documentation package was produced with assistance from ChatGPT. AI assistance was used to structure the Next.js application, draft types and route handlers, create the deterministic pricing engine, and prepare assignment documentation. The intended boundary is that an LLM may transform a plain-English description into candidate form fields, but it must not decide prices, quality tiers or savings. Those decisions live in ordinary TypeScript and are covered by tests. I would not trust generated pricing figures, model availability, legal/privacy claims or benchmark conclusions without checking official provider documentation.

During a manual arithmetic review of the cost-engine tests, the expected value for a sample request was initially inconsistent with the formula. Ten requests of 1,000 input tokens and 500 output tokens at $8 and $40 per million tokens should cost $0.28, not $0.10. The expected test value was corrected before packaging. This illustrates why generated tests and code still need independent calculation and review.

**Candidate evidence to add:** [List the AI tools and versions you personally used, the parts you accepted, the parts you rewrote, and one specific incorrect suggestion or output you caught yourself. Include the test or source that exposed it.] Do not describe this draft as independent implementation work; disclose the assistance and your own verification accurately.

## 5. Self-rating

Complete each score after the full build and use one sentence of evidence for each. A score without an example is difficult to evaluate. Compare the rating with the assignment rubric and the actual repository state, especially the test run, public deployment, accessibility review, Git history and customer interviews.

- **Discipline: [1–10].** [Explain how your dated work log and commits show when you started, how consistently you shipped, and how you handled days off.]
- **Code quality: [1–10].** [Refer to strict types, separation of the cost engine from AI, abstractions, tests, error paths and code review.]
- **Design sense: [1–10].** [Refer to the actual mobile layout, form clarity, visual hierarchy, accessible labels, contrast and Lighthouse result.]
- **Problem-solving: [1–10].** [Give one concrete technical problem, the alternatives you tested and the evidence for the final choice.]
- **Product thinking: [1–10].** [Refer to real customer conversations, what you changed from them, the clarity of the target user and whether the result led to qualified interest.]

**Overall reflection:** [Write what you would change first with two more days and why. Include one limitation you would disclose to a customer.] Do not choose scores to look impressive. The strongest self-rating is specific, proportionate and supported by work that can be inspected in the repository.
