# Methodology

All formulas live in `src/lib/metrics.ts`, one pure function per metric, and the formula text the app shows lives in `src/lib/definitions.ts`. `docs/glossary.md` carries the same text; a test fails if they drift.

## Periods

- T12M: the 12 months ending at the selected month. Shorter windows are annualized where the metric allows it and labeled "annualized".
- Quarter: the 3 months ending at the selected month. Prior quarter: the 3 months before that.
- Runway: last three months' average net burn.

## Lineage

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
| Productivity | Revenue, Ending FTE, Gross profit, People spend |
| Resource mix and AI | People, Outsourced, Operating AI, Product AI, Systems, Other spend |

## Edge cases (shown as n/m with a reason)

- Under 13 months: ARR growth, GRR, NRR, Rule of 40, burn multiple.
- No prior-quarter S&M: CAC, CAC payback, magic number ("Needs one prior quarter of S&M.").
- Zero new customers: CAC. Net new ARR at or below zero: burn multiple, opex per $ of net new ARR.
- Zero or negative burn: runway shows "Cash-flow positive".
- Gross margin at or below zero: CAC payback, LTV. Zero logo churn: LTV.

## Checks

- ARR check: Beginning ARR + New + Expansion − Contraction − Churned must equal next month's Beginning ARR.
- Spend check: spend by function must equal spend by resource class within 1%.
