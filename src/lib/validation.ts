import type { MonthInput } from "./types";

export type WarningCategory = "invalid" | "missing" | "totals";

export interface WarningSummaryLine {
  category: WarningCategory;
  count: number;
  text: string;
}

const CATEGORY_TEXT: Record<WarningCategory, { one: string; many: string; note: string }> = {
  invalid: {
    one: "invalid value",
    many: "invalid values",
    note: "Values that cannot be right, such as negatives or more churn than exists.",
  },
  missing: {
    one: "missing or repeated month",
    many: "missing or repeated months",
    note: "Gaps or duplicates in the months entered, or fewer than 13.",
  },
  totals: {
    one: "total that does not match its parts",
    many: "totals that do not match their parts",
    note: "Totals, bridges or carried-forward counts that do not add up.",
  },
};

/** Counts issues by category. extraTotals adds uploaded total columns that did not match. */
export function summarizeWarnings(ws: Warning[], extraTotals = 0): WarningSummaryLine[] {
  const counts: Record<WarningCategory, number> = { invalid: 0, missing: 0, totals: extraTotals };
  for (const w of ws) counts[w.category]++;
  return (Object.keys(counts) as WarningCategory[])
    .filter((c) => counts[c] > 0)
    .map((c) => {
      const t = CATEGORY_TEXT[c];
      return {
        category: c,
        count: counts[c],
        text: `${counts[c]} ${counts[c] === 1 ? t.one : t.many}. ${t.note}`,
      };
    });
}

export interface Warning {
  month: string;
  kind: "arr" | "spend" | "customers" | "data";
  category: WarningCategory;
  message: string;
}

/** Total spend by function: Cost of revenue excl. AI + Product AI cost + S&M + Other opex. */
export function functionTotal(r: MonthInput): number {
  return r.costOfRevenueExAi + r.productAiCost + r.salesMarketing + r.otherOpex;
}
/** Total spend by resource class: People + Outsourced + Operating AI + Product AI + Systems + Other. */
export function classTotal(r: MonthInput): number {
  return (
    r.peopleSpend +
    r.outsourcedSpend +
    r.operatingAiSpend +
    r.productAiCost +
    r.systemsSpend +
    r.otherSpend
  );
}

const NON_NEGATIVE: (keyof MonthInput)[] = [
  "beginningArr",
  "newArr",
  "expansionArr",
  "contractionArr",
  "churnedArr",
  "customersStart",
  "newCustomers",
  "churnedCustomers",
  "revenue",
  "costOfRevenueExAi",
  "productAiCost",
  "salesMarketing",
  "otherOpex",
  "peopleSpend",
  "outsourcedSpend",
  "operatingAiSpend",
  "systemsSpend",
  "otherSpend",
  "sbc",
  "endingFte",
  "endingCash",
  "financingInflows",
  "capex",
];

function nextMonth(m: string): string {
  const [y, mo] = m.split("-").map(Number) as [number, number];
  return mo === 12 ? `${y + 1}-01` : `${y}-${String(mo + 1).padStart(2, "0")}`;
}

/** Reconciliation checks from the spec plus basic validity checks on entered data. */
export function validate(rows: MonthInput[]): Warning[] {
  const out: Warning[] = [];
  const first = rows[0];
  if (first && rows.length < 13) {
    out.push({
      month: first.month,
      category: "missing",
      kind: "data",
      message: `Only ${rows.length} month${rows.length === 1 ? "" : "s"} entered. Trailing twelve-month metrics need 13.`,
    });
  }
  rows.forEach((r, i) => {
    const neg = NON_NEGATIVE.filter((k) => (r[k] as number) < 0);
    if (neg.length > 0) {
      out.push({
        month: r.month,
        category: "invalid",
        kind: "data",
        message: `Negative value in ${neg.length} field${neg.length === 1 ? "" : "s"} that should be zero or more. Enter losses as positive numbers.`,
      });
    }
    if (r.churnedCustomers > r.customersStart + r.newCustomers) {
      out.push({
        month: r.month,
        category: "invalid",
        kind: "customers",
        message: "More customers churned than the month started with plus new customers.",
      });
    }
    if (r.contractionArr + r.churnedArr > r.beginningArr + r.newArr + r.expansionArr) {
      out.push({
        month: r.month,
        category: "invalid",
        kind: "arr",
        message: "Contraction plus churned ARR is larger than all ARR available this month.",
      });
    }
    const next = rows[i + 1];
    if (next && next.month !== nextMonth(r.month)) {
      out.push({
        month: r.month,
        category: "missing",
        kind: "data",
        message:
          next.month === r.month
            ? "This month appears twice."
            : `The next month entered is ${next.month}, so at least one month is missing.`,
      });
    }
    if (next) {
      const endCust = r.customersStart + r.newCustomers - r.churnedCustomers;
      if (endCust !== next.customersStart) {
        out.push({
          month: r.month,
          category: "totals",
          kind: "customers",
          message: `Customers at start + New − Churned is ${endCust.toLocaleString("en-US")}, but next month starts with ${next.customersStart.toLocaleString("en-US")}.`,
        });
      }
    }
    if (next) {
      const ending = r.beginningArr + r.newArr + r.expansionArr - r.contractionArr - r.churnedArr;
      if (Math.abs(ending - next.beginningArr) > 0.5) {
        out.push({
          month: r.month,
          category: "totals",
          kind: "arr",
          message: `Beginning ARR + New + Expansion − Contraction − Churned is ${Math.round(ending).toLocaleString("en-US")}, but next month's Beginning ARR is ${Math.round(next.beginningArr).toLocaleString("en-US")}.`,
        });
      }
    }
    const f = functionTotal(r);
    const c = classTotal(r);
    const base = Math.max(Math.abs(f), Math.abs(c));
    if (base > 0 && Math.abs(f - c) / base > 0.01) {
      out.push({
        month: r.month,
        category: "totals",
        kind: "spend",
        message: `Spend by function is ${Math.round(f).toLocaleString("en-US")} but spend by resource class is ${Math.round(c).toLocaleString("en-US")} (gap over 1%).`,
      });
    }
  });
  return out;
}
