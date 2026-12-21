# Meterline: LLM Cost Optimizer

Meterline is a free workload cost audit for engineers and founders who want to understand what their LLM API traffic costs and where lower-cost models or pricing features may help. It compares a workload against a checked six-provider catalog, then applies deterministic model, caching, batch, routing and committed-capacity calculations with the assumptions exposed.

## Product preview

The product is built as a responsive multi-page Next.js application (`/`, `/pricing`, `/methodology`, `/about`, `/import`, `/spot-check`, and `/r/[id]`) with a manual workload builder, optional plain-English intake, CSV usage import, live spot-check, per-line model comparisons, a savings contribution view, email capture, an embeddable widget (`public/widget.js`), and public report URLs.

### Screenshots

The application source is complete, but browser screenshots have not yet been captured in this environment. Before submitting, add at least three real screenshots of the running app to `docs/screenshots/` and replace these placeholders:

1. `docs/screenshots/01-workload-builder.png` — builder with two workload lines.
2. `docs/screenshots/02-results.png` — results metrics, lever contribution and model comparison.
3. `docs/screenshots/03-public-report.png` — the public shareable report page.

### Demo video

**Pending:** record a 2–3 minute walkthrough showing manual entry, AI intake (when configured), recalculation, report sharing and lead capture. Add the public video URL here before submission.

## Quick start

### Requirements

- Node.js 22 or later
- npm 10 or later
- A Supabase project for persistent public reports, lead storage, rate limiting and the daily AI budget counter
- An OpenAI API key for plain-English intake (optional; the manual calculator works without it)
- A Resend API key and verified sender domain for transactional email (optional for local development)

### Install and run

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`.

### Required environment variables

| Variable | Required for | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | Deployed report links | Public base URL, for example your Vercel URL |
| `NEXT_PUBLIC_SUPABASE_URL` | Reports, leads, quota and rate-limit storage | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side Supabase access | Server only. Never expose this in a client bundle |
| `RATE_LIMIT_SALT` | API abuse protection | Long random secret used to hash IP addresses |
| `OPENAI_API_KEY` | Plain-English intake | Server-side key; the app fixes the parser model to GPT-6 Luna |
| `RESEND_API_KEY` | Transactional email | Optional until the email sender is verified |
| `EMAIL_FROM` | Transactional email | Verified sender, such as `Meterline <reports@example.com>` |

### Database setup

1. Create a Supabase project.
2. Open its SQL editor and run [`supabase/schema.sql`](supabase/schema.sql).
3. Add the Supabase URL, service-role key and rate-limit salt to `.env.local`.
4. Restart the dev server.

The service-role key is used only in server routes. Row-level security is enabled and no public table policies are created. Public reports are retrieved through a server route, not direct browser access.

### Build, lint and test

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

## Deploy

The intended deployment is Vercel with the repository connected to a project. Add the environment variables from the table above to the Vercel project settings, run the Supabase migration, then deploy the `main` branch. The public report route and Open Graph image route require the production Supabase variables. A live deployment has **not** been created from this workspace; add the deployed URL here after publishing and verifying it in a private browser window.

## Decisions

1. **Next.js App Router and TypeScript:** route handlers keep API keys on the server, report pages can render metadata per report, and strict typing makes the workload and pricing catalog explicit.
2. **Deterministic cost engine:** AI is limited to extracting user language into a reviewable schema. The pricing calculation is ordinary TypeScript so it is testable and reproducible.
3. **Supabase Postgres:** it stores public report payloads, private lead records, hashed rate-limit counters and atomic daily AI-budget reservations without requiring a separate database service.
4. **No account before value:** users can enter workloads and see the calculation first. Email is requested only after the results are visible.
5. **Sequential lever application:** model changes are considered first, then cache, batch, routing and the committed-capacity assumption. Each lever is measured against the remaining spend, avoiding double-counted savings.

## Important limitations before submission

- The pricing catalog was checked on 2026-12-17. Promotions, model availability, peak periods, regional rates and token thresholds can change; see `PRICING_SOURCES.md`.
- Quality tiers are screening judgments, not claims of equivalence. Run a task-specific evaluation before production migration.
- Google Gemini 3.8 Flash has a published introductory rate through 2026-12-31 and a higher rate starting 2027-01-01. Update the catalog after that date.
- DeepSeek exposes two priced model endpoints in the checked rate card. The catalog includes thinking and non-thinking modes of V4-Pro as separate quality profiles, not as separate price SKUs.
- Customer conversations, the personal six-day work log, screenshots, demo video, Git history and live deployment must be completed by the candidate. They are intentionally not fabricated in this package.
- The cost-engine smoke checks and TypeScript/TSX syntax transpilation were run during packaging. A full dependency-backed `npm test`, lint, type-check and production build could not be run here because package installation timed out; run the commands above after `npm install` on your development machine.

## Repository contents

All required assignment Markdown files are at the repository root: `README.md`, `ARCHITECTURE.md`, `BUILD_LOG.md`, `RETRO.md`, `TESTS.md`, `PRICING_SOURCES.md`, `MODEL_TIERS.md`, `PROMPTS.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `CUSTOMER_CONVERSATIONS.md`, `LANDING_COPY.md` and `METRICS.md`. `DEVLOG.md` is included because the submission-form screenshot also names it.
