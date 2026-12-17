# Architecture

## System diagram

```mermaid
flowchart TD
    Visitor[Visitor browser] --> App[Next.js workload builder]
    App --> Local[Browser localStorage]
    App -->|Manual values| Engine[Deterministic TypeScript cost engine]
    App -->|Plain-English description| Intake[POST /api/intake]
    Intake --> Guard[Supabase rate-limit and daily budget RPC]
    Guard --> LLM[OpenAI GPT-6 Luna]
    LLM --> Validate[Zod schema and catalog validation]
    Validate --> App
    Engine --> Results[Results and model alternatives]
    Results -->|Create public report| Reports[POST /api/reports]
    Reports --> Recalc[Recalculate on server]
    Recalc --> DB[(Supabase Postgres)]
    Results -->|Email after results| Leads[POST /api/leads]
    Leads --> DB
    Leads --> Email[Resend transactional email]
    Public[GET /r/:id] --> DB
    Public --> OG[Dynamic Open Graph image]
```

## Data flow

1. The visitor creates one to eight workload lines manually or writes a plain-English description. Manual values are persisted in browser local storage, so a refresh does not discard the draft.
2. The intake endpoint accepts at most 10,000 characters. It applies a hashed-IP rate limit, reserves a fixed $0.01 against the global $5/day parser budget, calls a fixed low-cost model from the server, then parses and validates the returned JSON with Zod. Model IDs must match the checked catalog and provider. On any error, the UI keeps the manual builder available.
3. The client cost engine calculates all spend deterministically from the catalog. It does not call an LLM. Candidate models must have a task tier at or above the user's quality floor. If no affordable candidate meets that floor, the current model is left unchanged rather than recommending an unvalidated upgrade as a saving.
4. Cost levers are applied in order: model selection, prompt caching, batch processing, routing, committed capacity. A later lever is applied only to the remaining amount. Cache or routing changes that would increase cost are not counted as savings.
5. When the user chooses to create a public report, the server validates the workload and recalculates totals independently. It stores only workload/model data and the calculation in `public_reports`. Email, company and role fields are stored separately in `leads`.
6. The public `/r/:id` page reads the report server-side. Its metadata points to `/api/og/:id`, which renders a dynamic image with the savings figure.

## Stack choices

- **Next.js App Router + React + TypeScript:** a single repository for the responsive UI, server routes, public report rendering and dynamic Open Graph images.
- **Zod:** runtime validation for user input and model-extracted JSON. Static TypeScript types alone cannot validate untrusted API responses.
- **Supabase Postgres:** report and lead persistence plus atomic RPC functions for per-IP limits and daily AI-budget reservations.
- **Resend REST API:** one transactional report link after the visitor opts in. Email is not collected before results.
- **Vitest:** fast unit tests for deterministic calculations and schema validation.

## LLM cost and latency controls

The only LLM call is plain-English intake. It is server-side, fixed to GPT-6 Luna, capped at 10,000 input characters and 1,000 completion tokens, limited to 12 requests per hashed IP per five minutes, and requires a pre-call $0.01 reservation against an atomic $5 daily budget. The reservation is intentionally not refunded after timeouts, which can understate remaining budget but cannot cause concurrent requests to bypass the cap. The parser does not receive API usage data, secrets or report leads. If the key or Supabase quota storage is missing, intake fails closed and manual input remains available.

The estimate itself performs no inference. It is a pure function over validated workload lines and a versioned price catalog.

## Scaling to 10,000 reports/day

At that volume, I would separate report creation from email delivery with a durable queue, put a read-optimized report store or cache in front of the database, introduce scheduled retention for expired rate-limit rows, and add database connection pooling. I would instrument p95 API latency, Supabase query time, report-create failures, duplicate lead submissions, LLM reservations and actual provider usage. Report payloads are compact JSON, so the first scaling concern is request concurrency and database connections rather than blob storage. I would also version every pricing catalog and report schema so old links remain interpretable after prices change.

## Security and privacy boundaries

- Service-role credentials are read only in server routes.
- Row-level security is enabled on every application table; no anonymous policies are defined.
- The application hashes the forwarded client IP with an environment-specific salt before writing a rate-limit key. Raw IP values are not stored.
- Public report payloads omit email, company, role and spend band.
- Lead endpoints apply a separate rate limit.
- No authentication is required to calculate; email is optional and appears after results.
