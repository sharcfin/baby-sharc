import type { MonthInput } from "./types";

export interface Warning {
  month: string;
  kind: "arr" | "spend";
  message: string;
}

/** Total spend by function: Cost of revenue excl. AI + Product AI cost + S&M + Other opex. */
export function functionTotal(r: MonthInput): number {
  return r.costOfRevenueExAi + r.productAiCost + r.salesMarketing + r.otherOpex;
}
/** Total spend by resource class: People + Outsourced + Operating AI + Product AI + Systems + Other. */
export function classTotal(r: MonthInput): number {
  return r.peopleSpend + r.outsourcedSpend + r.operatingAiSpend + r.productAiCost + r.systemsSpend + r.otherSpend;
}

/** Both reconciliation checks from the spec. */
export function validate(rows: MonthInput[]): Warning[] {
  const out: Warning[] = [];
  rows.forEach((r, i) => {
    const next = rows[i + 1];
    if (next) {
      const ending = r.beginningArr + r.newArr + r.expansionArr - r.contractionArr - r.churnedArr;
      if (Math.abs(ending - next.beginningArr) > 0.5) {
        out.push({
          month: r.month,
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
        kind: "spend",
        message: `Spend by function is ${Math.round(f).toLocaleString("en-US")} but spend by resource class is ${Math.round(c).toLocaleString("en-US")} (gap over 1%).`,
      });
    }
  });
  return out;
}
