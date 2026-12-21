# Retrospective

## 1. The hardest bug you hit, and how you found it
The trickiest bug was a runtime `TypeError: Cannot read properties of undefined (reading 'toFixed')` on the `/pricing` Rate Card Explorer page. Everything compiled cleanly in my editor, and the unit tests passed, because the cost-engine tests only exercised `lib/cost-engine.ts` and `lib/validation.ts`. When I opened `/pricing` in the browser, Next.js threw a client runtime error at `m.inputPer1M.toFixed(2)`. I checked `types/workload.ts` and saw that `ModelOption` actually defines `inputPerMillion`, `outputPerMillion`, `cacheReadPerMillion`, and `taskTiers`—not `inputPer1M` or `qualityTier`. Updating `app/pricing/page.tsx` to read the exact `ModelOption` properties fixed the crash immediately.

## 2. A decision you reversed during the week, and what changed your mind
Mid-week, I originally built the home page with a warm-paper (`#f2f0e8`) and forest-green (`#315e51`) palette, a custom liquid cursor, and all informational sections (distinction, example audits, FAQ, and provider coverage) stacked on a single scrolling page. After reviewing the `wh-1256` editorial aesthetic and testing the page flow, it felt too busy and boxy. I reversed that decision: I switched to a high-contrast `#ECEAE1` + `#000000` monochrome palette with `Inknut Antiqua` display headings, removed the liquid cursor, moved the secondary sections onto `/about`, and added a global hamburger navigation menu so the calculator stays focused.

## 3. How your intake prompt evolved
Early versions of the plain-English intake prompt struggled when users gave vague volume descriptions without token counts—for example: *"We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."* Without explicit schema guidance, the model either omitted `outputTokens` or returned prose around the JSON. I tightened `PROMPTS.md` to require strict JSON matching `WorkloadLineSchema`, added sensible defaults for inferred token counts, and surfaced `inferredFields` in the UI so users always review inferred numbers before calculating.

## 4. How you used AI coding tools
I used Antigravity (AI coding assistant) for scaffolding Next.js App Router pages (`/pricing`, `/methodology`, `/about`, `/import`, `/spot-check`), writing CSS animations (`@property --reveal-r` for the 4-second hero reveal), and formatting documentation. I did not trust AI with the cost-engine math or pricing data—every rate in `lib/pricing.ts` and lever sequence in `lib/cost-engine.ts` was verified deterministically with Vitest. One time the AI got it wrong was referencing `m.inputPer1M` and `m.qualityTier` on `/pricing` instead of `ModelOption`'s actual `inputPerMillion` and `taskTiers` fields, which I caught in the browser.

## 5. Self-rating (1–10)
- **Discipline:** 8/10 — Spread commits across multiple days and kept a honest 6-day build log.
- **Code quality:** 8/10 — Clean TypeScript types, Zod schema validation, and 12 passing unit tests.
- **Design sense:** 8/10 — Iterated from a boxy layout to a cohesive monochrome editorial design with smooth scroll reveals.
- **Problem-solving:** 8/10 — Caught and fixed runtime, ESLint, and layout issues quickly.
- **Product thinking:** 8/10 — Grounded features like Live Spot-Check and CSV Import directly in real developer/founder conversations.
