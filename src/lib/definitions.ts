import type { BenchmarkKey } from "./benchmarks";

export type MetricId =
  | "endingArr"
  | "arrGrowth"
  | "netNewArr"
  | "mrr"
  | "arrBridge"
  | "logoChurn"
  | "grr"
  | "nrr"
  | "grossMargin"
  | "cac"
  | "cacPayback"
  | "magicNumber"
  | "ltv"
  | "ltvToCac"
  | "netBurn"
  | "burnMultiple"
  | "runway"
  | "ruleOf40"
  | "fcfMargin"
  | "opexPerNna"
  | "revenuePerEmployee"
  | "arrPerEmployee"
  | "gpPerEmployee"
  | "peopleCostRatio"
  | "resourceMix"
  | "totalAiSpend"
  | "aiCostRatio"
  | "aiMarginDrag"
  | "gmExAi";

export interface MetricDef {
  id: MetricId;
  label: string;
  module: "Growth" | "Retention" | "Unit economics" | "Efficiency and cash" | "Resource mix and AI";
  definition: string;
  /** Formula text. The Glossary screen and docs/glossary.md use this exact string. */
  formula: string;
  period: string;
  /** Framework metrics have no public benchmark. */
  framework?: boolean;
  benchmark?: BenchmarkKey;
  lowerIsBetter?: boolean;
}

export const METRICS: MetricDef[] = [
  {
    id: "endingArr",
    module: "Growth",
    label: "Ending ARR",
    definition: "Annual recurring revenue at the end of the period.",
    formula: "Beginning ARR + New ARR + Expansion ARR − Contraction ARR − Churned ARR",
    period: "Latest month",
  },
  {
    id: "arrGrowth",
    module: "Growth",
    label: "ARR growth",
    definition: "Year-over-year growth in ending ARR.",
    formula: "Ending ARR ÷ Ending ARR 12 months earlier − 1",
    period: "Latest month vs. 12 months earlier",
    benchmark: "arrGrowth",
  },
  {
    id: "netNewArr",
    module: "Growth",
    label: "Net new ARR",
    definition: "ARR added in the period after contraction and churn.",
    formula: "New ARR + Expansion ARR − Contraction ARR − Churned ARR",
    period: "T12M",
  },
  {
    id: "mrr",
    module: "Growth",
    label: "MRR",
    definition: "Monthly recurring revenue.",
    formula: "Ending ARR ÷ 12",
    period: "Latest month",
  },
  {
    id: "arrBridge",
    module: "Growth",
    label: "ARR bridge",
    definition: "How ARR moved from the start to the end of the period.",
    formula: "Beginning ARR → + New → + Expansion → − Contraction → − Churn → Ending ARR",
    period: "Selectable",
  },
  {
    id: "logoChurn",
    module: "Retention",
    label: "Logo churn",
    definition: "Share of customers who gave notice over the last 12 months, counted at notice.",
    formula: "T12M churned customers ÷ Customers at the start of the window",
    period: "T12M",
    lowerIsBetter: true,
  },
  {
    id: "grr",
    module: "Retention",
    label: "GRR",
    definition: "Gross revenue retention: starting ARR kept before expansion.",
    formula: "(ARR 12 months ago − T12M contraction − T12M churn) ÷ ARR 12 months ago",
    period: "T12M approximation",
    benchmark: "grr",
  },
  {
    id: "nrr",
    module: "Retention",
    label: "NRR",
    definition: "Net revenue retention: starting ARR kept including expansion.",
    formula:
      "(ARR 12 months ago + T12M expansion − T12M contraction − T12M churn) ÷ ARR 12 months ago",
    period: "T12M approximation",
    benchmark: "nrr",
  },
  {
    id: "grossMargin",
    module: "Unit economics",
    label: "Gross margin",
    definition: "Revenue left after cost of revenue, including product AI cost.",
    formula: "(Revenue − Cost of revenue excl. AI − Product AI cost) ÷ Revenue",
    period: "Quarter",
    benchmark: "grossMargin",
  },
  {
    id: "cac",
    module: "Unit economics",
    label: "CAC",
    definition: "Blended cost to win one new customer.",
    formula: "Prior-quarter S&M ÷ New customers this quarter",
    period: "Quarter (prior-quarter S&M)",
    lowerIsBetter: true,
  },
  {
    id: "cacPayback",
    module: "Unit economics",
    label: "CAC payback",
    definition: "Months of gross profit from new and expansion ARR needed to recover S&M.",
    formula: "Prior-quarter S&M ÷ ((New ARR + Expansion ARR this quarter) × Gross margin ÷ 12)",
    period: "Quarter (prior-quarter S&M)",
    benchmark: "cacPayback",
    lowerIsBetter: true,
  },
  {
    id: "magicNumber",
    module: "Unit economics",
    label: "Magic number",
    definition: "Net new ARR produced per dollar of last quarter's S&M.",
    formula: "Net new ARR this quarter ÷ Prior-quarter S&M",
    period: "Quarter (prior-quarter S&M)",
    benchmark: "magicNumber",
  },
  {
    id: "ltv",
    module: "Unit economics",
    label: "LTV",
    definition: "Lifetime gross profit from a typical customer.",
    formula: "(Ending ARR ÷ Ending customers) × T12M gross margin ÷ T12M logo churn",
    period: "T12M margin and churn",
  },
  {
    id: "ltvToCac",
    module: "Unit economics",
    label: "LTV:CAC",
    definition: "Lifetime gross profit returned per dollar of acquisition cost.",
    formula: "LTV ÷ CAC",
    period: "Quarter CAC, T12M LTV",
    benchmark: "ltvToCac",
  },
  {
    id: "netBurn",
    module: "Efficiency and cash",
    label: "Net burn",
    definition: "Cash used in the period, excluding financing.",
    formula: "Cash 12 months ago − Ending cash + T12M financing inflows",
    period: "T12M",
    lowerIsBetter: true,
  },
  {
    id: "burnMultiple",
    module: "Efficiency and cash",
    label: "Burn multiple",
    definition: "Cash burned per dollar of net new ARR.",
    formula: "T12M net burn ÷ T12M net new ARR",
    period: "T12M",
    benchmark: "burnMultiple",
    lowerIsBetter: true,
  },
  {
    id: "runway",
    module: "Efficiency and cash",
    label: "Runway",
    definition: "Months of cash left at the recent burn rate.",
    formula: "Ending cash ÷ Average monthly net burn over the last three months",
    period: "T3M burn",
  },
  {
    id: "ruleOf40",
    module: "Efficiency and cash",
    label: "Rule of 40",
    definition: "Growth plus profitability.",
    formula: "ARR growth + FCF margin",
    period: "T12M",
    benchmark: "ruleOf40",
  },
  {
    id: "fcfMargin",
    module: "Efficiency and cash",
    label: "FCF margin",
    definition: "Free cash flow as a share of revenue.",
    formula: "(T12M operating cash flow − T12M capex) ÷ T12M revenue",
    period: "T12M",
  },
  {
    id: "opexPerNna",
    module: "Efficiency and cash",
    label: "Opex per $ of net new ARR",
    definition: "Operating spend needed to add one dollar of ARR.",
    formula: "T12M (S&M + Other opex) ÷ T12M net new ARR",
    period: "T12M",
    lowerIsBetter: true,
  },
  {
    id: "revenuePerEmployee",
    module: "Resource mix and AI",
    label: "Revenue per employee",
    definition: "Annual revenue supported by each employee.",
    formula: "T12M revenue ÷ average of monthly ending FTE over the window",
    period: "T12M",
  },
  {
    id: "arrPerEmployee",
    module: "Resource mix and AI",
    label: "ARR per employee",
    definition: "ARR supported by each employee.",
    formula: "Ending ARR ÷ Ending FTE",
    period: "Latest month",
    benchmark: "arrPerEmployee",
  },
  {
    id: "gpPerEmployee",
    module: "Resource mix and AI",
    label: "Gross profit per employee",
    definition: "Annual gross profit supported by each employee.",
    formula: "T12M gross profit ÷ average of monthly ending FTE over the window",
    period: "T12M",
  },
  {
    id: "peopleCostRatio",
    module: "Resource mix and AI",
    label: "People cost ratio",
    definition: "Fully loaded payroll, excluding SBC, as a share of revenue.",
    formula: "T12M people spend ÷ T12M revenue",
    period: "T12M",
    framework: true,
  },
  {
    id: "resourceMix",
    module: "Resource mix and AI",
    label: "Resource mix",
    definition: "Share of total spend by resource class: People, Outsourced, AI, Systems, Other.",
    formula: "Spend by class ÷ Total spend (including cost of revenue)",
    period: "T12M",
    framework: true,
  },
  {
    id: "totalAiSpend",
    module: "Resource mix and AI",
    label: "Total AI spend",
    definition: "AI cost in the product plus AI used to run the company.",
    formula: "Product AI cost + Operating AI spend",
    period: "T12M",
    framework: true,
  },
  {
    id: "aiCostRatio",
    module: "Resource mix and AI",
    label: "AI cost ratio",
    definition: "Total AI spend as a share of revenue.",
    formula: "Total AI spend ÷ Revenue",
    period: "T12M",
    framework: true,
  },
  {
    id: "aiMarginDrag",
    module: "Resource mix and AI",
    label: "AI margin drag",
    definition: "Gross margin points taken by product AI cost.",
    formula: "Product AI cost ÷ Revenue",
    period: "T12M",
    framework: true,
  },
  {
    id: "gmExAi",
    module: "Resource mix and AI",
    label: "Gross margin ex-AI",
    definition: "Gross margin before product AI cost, comparable with classic SaaS.",
    formula: "(Revenue − Cost of revenue excl. AI) ÷ Revenue",
    period: "T12M",
    framework: true,
  },
];

export const DEF: Record<MetricId, MetricDef> = Object.fromEntries(
  METRICS.map((m) => [m.id, m]),
) as Record<MetricId, MetricDef>;
