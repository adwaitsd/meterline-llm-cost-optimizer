# Product metrics

## North Star: qualified cost-audit reports

The North Star is the number of completed reports per month that meet two conditions: the workload contains enough information to calculate a defensible estimate, and the visitor either saves the report or shares it with another team member. This is a better signal than daily active users because a cost audit is an occasional decision tool. A team may use it a few times per year and still receive significant value.

## Three input metrics

1. **Workload completion rate:** completed calculations divided by builder starts. This shows whether the form is understandable and whether users can estimate their request volumes.
2. **Report save/share rate:** reports that are emailed or publicly shared divided by completed calculations. This indicates that the result is useful and credible enough to keep or circulate.
3. **Qualified savings rate:** completed reports with at least $1,000/month of estimated opportunity, divided by all completed reports. This identifies the segment likely to benefit from a Meterline conversation. It must be monitored with a low-savings counter-metric so the product does not exaggerate opportunities to increase lead volume.

## Instrument first

I would instrument a privacy-conscious event sequence: `builder_started`, `workload_line_added`, `intake_attempted`, `intake_fallback`, `calculation_completed`, `report_created`, `report_emailed`, `report_shared` and `lead_submitted`. Event properties should contain provider/model categories, token-volume bands and task type where appropriate, not prompt text, email addresses, API keys or raw IP addresses. A random report ID can join report events without embedding contact details in the public payload.

I would also monitor model catalog freshness, failed report writes, schema rejection rate, email delivery failures, API p95 latency, rate-limit rejections and the reserved daily LLM budget. Weekly review should compare the top three model recommendations with users' own evaluation outcomes where they voluntarily provide them.

## What would change direction

If fewer than 20% of visitors who start a workload finish a calculation after 200 qualified visits, simplify intake and improve token estimation before adding features. If users calculate but fewer than 5% save or share reports, interview those users about trust and usefulness. If more than 70% of reports show less than $50/month in opportunity, narrow acquisition toward teams with meaningful LLM spend rather than changing the engine to manufacture savings. Success is better decisions and qualified conversations, not a large count of anonymous visits.
