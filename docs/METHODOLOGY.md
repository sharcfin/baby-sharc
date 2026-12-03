# Methodology

All formulas live in `src/lib/metrics.ts`, one pure function per metric, and the formula text the app shows lives in `src/lib/definitions.ts`. `docs/glossary.md` carries the same text; a test fails if they drift.

## Periods

- T12M: the 12 months ending at the selected month. Shorter windows are annualized where the metric allows it and labeled "annualized".
- Quarter: the 3 months ending at the selected month. Prior quarter: the 3 months before that.
- Runway: last three months' average net burn.

## Lineage

### Ending ARR

ARR is carried forward from month one's beginning ARR plus each month's New and Expansion ARR, less Contraction and Churned ARR. Beginning ARR typed into later months is checked against the bridge, not used in metrics. A typed value that does not tie is flagged on Inputs and never changes the calculated ARR series.

| Metric | Inputs |
| --- | --- |
| ARR, net new ARR, ARR growth | Beginning ARR (month 1), New, Expansion, Contraction, Churned ARR |
| GRR, NRR | ARR 12 months ago, T12M Expansion, Contraction, Churned ARR |
| Logo churn | Customers at start, Churned customers |
| Gross margin | Revenue, Cost of revenue excl. AI, Product AI cost |
| CAC, CAC payback, magic number | Prior-quarter S&M, New customers, New and Expansion ARR, Gross margin |
| LTV, LTV:CAC | Ending ARR, Ending customers, T12M gross margin, T12M logo churn, CAC |
| Net burn, burn multiple, runway | Ending cash, Financing inflows, Net new ARR |
| FCF margin, Rule of 40 | Operating cash flow, Capex, Revenue, ARR growth |
| Opex per $ of net new ARR | S&M, Other opex, Net new ARR |
| Productivity | Revenue, Ending FTE, Gross profit, People spend. Revenue and gross profit per employee divide by the average of monthly ending FTE over the window. |
| Resource mix and AI | People, Outsourced, Operating AI, Product AI, Systems, Other spend |

## Edge cases (shown as n/m with a reason)

- Under 13 months: ARR growth, GRR, NRR, Rule of 40, burn multiple.
- No prior-quarter S&M: CAC, CAC payback, magic number ("Needs one prior quarter of S&M.").
- Zero new customers: CAC. Net new ARR at or below zero: burn multiple, opex per $ of net new ARR.
- Zero or negative burn: burn multiple (with the required 13 months) and runway show "Cash-flow positive", with their reason available as a tooltip.
- Gross margin at or below zero: CAC payback, LTV. Zero logo churn: LTV.

### Partial trailing periods

Results calculated over fewer than 12 months carry an "{n}-month" note, including opex per $ of net new ARR, net new ARR, the ARR bridge, FCF margin, net burn, people cost ratio, resource mix, total AI spend, AI cost ratio, AI margin drag and gross margin ex-AI. Net burn counts only months with a prior cash balance. Annualized results (logo churn, LTV, LTV:CAC, revenue per employee and gross profit per employee) retain the "annualized" note. Metrics that require 13 months remain n/m instead of presenting a partial result. Quarter and latest-month metrics do not receive a trailing-period note.

## Checks

- ARR check: Beginning ARR + New + Expansion − Contraction − Churned must equal next month's Beginning ARR.
- Spend check: spend by function must equal spend by resource class within 1%.


## Top efficiency opportunities

The browser applies fixed, unlicensed rules of thumb from `src/lib/thresholds.ts`. These are not Benchmarkit peer benchmarks and are not financial advice. Opportunities, metric reads, and Board Summary watch items use this same configuration. Null and non-finite values are skipped.

Each breached threshold is ranked by relative gap: `abs(value - threshold) / abs(threshold)`, largest first. Only the top three appear on Overview; ties preserve rule order. The severe magic-number tier does not override gap ranking. Each card displays the threshold used.

| Metric | Flag | Severe tier |
| --- | --- | --- |
| CAC payback | Above 24 months | None |
| Burn multiple | Above 2.0x | None |
| Net revenue retention | Below 100% | None |
| Gross revenue retention | Below 85% | None |
| Gross margin | Below 70% | None |
| AI cost ratio | Above 15% of revenue | None |
| LTV:CAC | Below 3x | None |
| Magic number | Below 0.75 | Below 0.5 |
| Rule of 40 | Below 40% | None |
| Runway | Below 18 months | None |

A value exactly at a threshold is not flagged. Runway between 18 and 24 months retains the planning read. Board watch items apply the runway, burn multiple, GRR, NRR, magic number, and Rule of 40 rules, alongside reconciliation warnings and any licensed benchmark positions. Larkspur's top three opportunities are Rule of 40, magic number, then gross revenue retention.
