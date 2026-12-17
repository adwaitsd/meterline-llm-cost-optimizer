# Automated tests

Run all automated tests with:

```bash
npm test
```

The suite is implemented in `tests/cost-engine.test.ts` and `tests/validation.test.ts`.

## Cost engine tests

| Test | File | What it covers |
| --- | --- | --- |
| Published token arithmetic | `tests/cost-engine.test.ts` | Input and output token spend at per-million-token rates |
| Cache savings | `tests/cost-engine.test.ts` | Repeated prefix pricing lowers spend when a cache rate is available |
| Batch share | `tests/cost-engine.test.ts` | Batch discount applies only to the eligible traffic share |
| Missing cache support | `tests/cost-engine.test.ts` | A model without a published cache rate receives no invented cache savings |
| Sequential lever accounting | `tests/cost-engine.test.ts` | The sum of sequential levers reconciles to the line's total savings, within rounding tolerance |
| Quality-floor guard | `tests/cost-engine.test.ts` | The engine does not claim a lower-tier model meets an agentic quality floor |
| Multi-line aggregation | `tests/cost-engine.test.ts` | Separate workload lines aggregate into the report without mixing line totals |

## Intake and validation tests

| Test | File | What it covers |
| --- | --- | --- |
| Valid workload input | `tests/validation.test.ts` | A correctly typed workload line passes schema validation |
| Invalid bounds | `tests/validation.test.ts` | Negative token counts and out-of-range shares are rejected |
| Intake length bounds | `tests/validation.test.ts` | Too-short and over-limit natural-language descriptions are rejected |
| Valid structured extraction | `tests/validation.test.ts` | A well-formed JSON intake payload passes validation |
| Unsupported AI output | `tests/validation.test.ts` | Unknown providers and task types are rejected |

There are seven cost-engine tests and five input/AI-output validation tests. The API also checks that every extracted model ID belongs to the checked catalog and that the provider matches that model, which is covered by route-level validation logic but should receive an integration test before a production submission.

## Additional manual verification still required

- Supabase report creation and public report retrieval.
- Email and company fields remain absent from public report payloads.
- Resend delivery from the verified sender domain.
- Rate-limit behavior under concurrent requests.
- Daily LLM budget reservation under concurrent requests.
- Incognito access to the deployed URL and report preview metadata.
- Lighthouse mobile scores: performance at least 85, accessibility at least 90, best practices at least 90.
