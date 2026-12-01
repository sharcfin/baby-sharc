# SaaS + AI Efficiency Metrics Glossary

Every formula below matches the app word for word. Losses are entered as positive numbers. Churn is counted at notice. Stock-based compensation is shown separately and excluded from fully loaded cost.

Resource classes: People, Outsourced, AI (product AI cost plus operating AI spend), Systems, and Other (paid media, facilities, travel).

## Growth

### Ending ARR

Annual recurring revenue at the end of the period.

- Formula: Beginning ARR + New ARR + Expansion ARR − Contraction ARR − Churned ARR
- Period: Latest month

### ARR growth

Year-over-year growth in ending ARR.

- Formula: Ending ARR ÷ Ending ARR 12 months earlier − 1
- Period: Latest month vs. 12 months earlier

### Net new ARR

ARR added in the period after contraction and churn.

- Formula: New ARR + Expansion ARR − Contraction ARR − Churned ARR
- Period: T12M

### MRR

Monthly recurring revenue.

- Formula: Ending ARR ÷ 12
- Period: Latest month

### ARR bridge

How ARR moved from the start to the end of the period.

- Formula: Beginning ARR → + New → + Expansion → − Contraction → − Churn → Ending ARR
- Period: Selectable

## Retention

### Logo churn

Share of customers who gave notice over the last 12 months, counted at notice.

- Formula: T12M churned customers ÷ Customers at the start of the window
- Period: T12M

### GRR

Gross revenue retention: starting ARR kept before expansion.

- Formula: (ARR 12 months ago − T12M contraction − T12M churn) ÷ ARR 12 months ago
- Period: T12M approximation

### NRR

Net revenue retention: starting ARR kept including expansion.

- Formula: (ARR 12 months ago + T12M expansion − T12M contraction − T12M churn) ÷ ARR 12 months ago
- Period: T12M approximation

## Unit economics

### Gross margin

Revenue left after cost of revenue, including product AI cost.

- Formula: (Revenue − Cost of revenue excl. AI − Product AI cost) ÷ Revenue
- Period: Quarter

### CAC

Blended cost to win one new customer.

- Formula: Prior-quarter S&M ÷ New customers this quarter
- Period: Quarter (prior-quarter S&M)

### CAC payback

Months of gross profit from new and expansion ARR needed to recover S&M.

- Formula: Prior-quarter S&M ÷ ((New ARR + Expansion ARR this quarter) × Gross margin ÷ 12)
- Period: Quarter (prior-quarter S&M)

### Magic number

Net new ARR produced per dollar of last quarter's S&M.

- Formula: Net new ARR this quarter ÷ Prior-quarter S&M
- Period: Quarter (prior-quarter S&M)

### LTV

Lifetime gross profit from a typical customer.

- Formula: (Ending ARR ÷ Ending customers) × T12M gross margin ÷ T12M logo churn
- Period: T12M margin and churn

### LTV:CAC

Lifetime gross profit returned per dollar of acquisition cost.

- Formula: LTV ÷ CAC
- Period: Quarter CAC, T12M LTV

## Efficiency and cash

### Net burn

Cash used in the period, excluding financing.

- Formula: Cash 12 months ago − Ending cash + T12M financing inflows
- Period: T12M

### Burn multiple

Cash burned per dollar of net new ARR.

- Formula: T12M net burn ÷ T12M net new ARR
- Period: T12M

### Runway

Months of cash left at the recent burn rate.

- Formula: Ending cash ÷ Average monthly net burn over the last three months
- Period: T3M burn

### Rule of 40

Growth plus profitability.

- Formula: ARR growth + FCF margin
- Period: T12M

### FCF margin

Free cash flow as a share of revenue.

- Formula: (T12M operating cash flow − T12M capex) ÷ T12M revenue
- Period: T12M

### Opex per $ of net new ARR

Operating spend needed to add one dollar of ARR.

- Formula: T12M (S&M + Other opex) ÷ T12M net new ARR
- Period: T12M

## Resource mix and AI

### Revenue per employee

Annual revenue supported by each employee.

- Formula: T12M revenue ÷ Average FTE
- Period: T12M

### ARR per employee

ARR supported by each employee.

- Formula: Ending ARR ÷ Ending FTE
- Period: Latest month

### Gross profit per employee

Annual gross profit supported by each employee.

- Formula: T12M gross profit ÷ Average FTE
- Period: T12M

### People cost ratio (Framework)

Fully loaded payroll, excluding SBC, as a share of revenue.

- Formula: T12M people spend ÷ T12M revenue
- Period: T12M

### Resource mix (Framework)

Share of total spend by resource class: People, Outsourced, AI, Systems, Other.

- Formula: Spend by class ÷ Total spend (including cost of revenue)
- Period: T12M

### Total AI spend (Framework)

AI cost in the product plus AI used to run the company.

- Formula: Product AI cost + Operating AI spend
- Period: T12M

### AI cost ratio (Framework)

Total AI spend as a share of revenue.

- Formula: Total AI spend ÷ Revenue
- Period: T12M

### AI margin drag (Framework)

Gross margin points taken by product AI cost.

- Formula: Product AI cost ÷ Revenue
- Period: T12M

### Gross margin ex-AI (Framework)

Gross margin before product AI cost, comparable with classic SaaS.

- Formula: (Revenue − Cost of revenue excl. AI) ÷ Revenue
- Period: T12M

## Benchmark sources

- Benchmarkit 2026 B2B SaaS & AI-Native Metrics (calendar 2025 results, 342 companies). Primary source for every Benchmarked band.
- Cross-checks, not displayed: High Alpha + Visible 2026 Startup Benchmarks Report; SaaS Capital 2026 private SaaS survey.
