# Unit economics

The model below is a planning scenario, not Meterline's actual pricing or cost structure. The assignment gives a flat 20% committed-capacity discount for the calculator. For the business case, I assume Meterline can procure eligible inference capacity at 25% below public list price and resell it to a customer at 15% below list. The difference funds routing, support and gross profit. These assumptions must be tested with provider contracts and real customer demand.

## Value of one converted customer

Assume the target customer has $120,000 of annual LLM API spend at public list prices. Meterline can migrate 60% of that workload after the engineering team approves equivalent quality and operational behavior. Eligible annual list-price volume is therefore:

`$120,000 × 60% = $72,000`.

The customer pays 85% of list for the migrated portion:

`$72,000 × 85% = $61,200 annual Meterline revenue`.

At a provider acquisition cost of 75% of list, Meterline's cost of inference capacity is:

`$72,000 × 75% = $54,000`.

Annual gross profit is `$61,200 − $54,000 = $7,200`, equivalent to an 11.8% gross margin on Meterline revenue. The customer's annual saving on migrated usage is `$72,000 − $61,200 = $10,800`. Support and sales costs are not deducted from gross profit in this simple scenario.

## Customer acquisition cost by channel

The planning channels are organic technical community content, engineering newsletter contributions, and Meterline's own permissioned gateway telemetry. For a first 90-day experiment, assume fully loaded acquisition effort of $3,000 for community content, $2,500 for newsletter/editorial work, and $1,600 for telemetry-triggered account reviews. If each channel converts one customer, those are its assumed CACs. These are planning values, not observed results. The company should replace them with hours, contractor costs, event costs and actual closed-won counts after the experiment.

## Conversion requirements

Use a simple report-to-call-to-customer funnel. At an 8% report-to-call rate and a 20% call-to-customer rate, 1,000 completed reports create 80 calls and 16 customers. At $5,000 total acquisition cost for those 1,000 reports, blended CAC is `$5,000 / 16 = $312.50`. That CAC is well below the assumed $7,200 annual gross profit per customer. The funnel becomes less attractive if the report-to-call rate falls below 2%, the call close rate is below 10%, or the average migrated workload is much smaller than $72,000 per year.

Assuming a conservative two-year customer life, gross-profit LTV is `$7,200 × 2 = $14,400`. At a $1,600 telemetry CAC the LTV:CAC ratio is 9.0; at a $3,000 content CAC it is 4.8. Those ratios exclude support overhead and retention risk, so they should not be treated as final economics.

## What it takes to reach $1M ARR in 18 months

At $61,200 average annual Meterline revenue per customer, 17 retained customers produce `$1,040,400 ARR`. The company would need to prove that roughly 60% of customer spend is migratable, negotiate a 25% provider-cost advantage, keep quality and reliability within customer tolerance, and consistently close around one to two customers per month after the initial validation period. A larger customer mix could reduce the required account count; smaller workloads would increase it. The key test is not report volume. It is whether enough users have substantial eligible spend and trust Meterline to route production traffic through its gateway.
