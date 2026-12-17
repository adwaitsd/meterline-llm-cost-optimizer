# Round 1 submission checklist

This repository contains the application source, automated test source, Supabase schema, CI workflow and the required root-level Markdown deliverables. The following steps still require candidate-owned accounts, activity or evidence.

## Before you submit

- [ ] Confirm the company/product naming with the actual form. The uploaded form screenshot says “Credex”; the technical assignment PDF names the fictional product company “Meterline”. This implementation follows the PDF.
- [ ] Check all provider prices and model availability again on the submission date. In particular, the Gemini 3.8 Flash promotional rate in the catalog ends on 2026-12-31 and changes on 2027-01-01.
- [ ] Create a Supabase project and run `supabase/schema.sql`.
- [ ] Add production environment variables in `.env.local` and the hosting provider. Never commit real keys.
- [ ] Install dependencies, then run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`. Fix every failure before pushing.
- [ ] Test report creation, public report loading, PII separation, rate limiting, the daily AI budget cap and Resend delivery against configured services.
- [ ] Deploy the app and open the URL in a private/incognito browser window.
- [ ] Capture at least three real screenshots and add them under `docs/screenshots/`.
- [ ] Record a short demo video and replace the placeholder in `README.md` with its public URL.
- [ ] Complete `BUILD_LOG.md` with six actual dated entries. Keep it consistent with the real git history and the assignment's six-day window.
- [ ] Write up three real 10–15 minute customer conversations in `CUSTOMER_CONVERSATIONS.md`. Do not use invented names, quotes or spend figures.
- [ ] Replace the evidence prompts in `RETRO.md` with your own real experience and ensure each of the five answers is 150–400 words.
- [ ] Push the repository publicly with meaningful commits across at least five distinct calendar days, then confirm the CI checks are green.
- [ ] Run Lighthouse on the deployed mobile URL and record the actual scores. Targets: Performance ≥ 85, Accessibility ≥ 90, Best Practices ≥ 90.

A zip file alone does not satisfy the live URL, public Git history, customer-interview, demo or hosted-backend requirements. Do not represent those items as complete until you have verified them.
