/**
 * Metrics engine. One pure function per glossary metric.
 *
 * Conventions
 * - `rows` is the monthly input, oldest first. `end` is the index of the last month in the period.
 * - T12M = the 12 months ending at `end` (fewer if fewer exist, where the metric allows it).
 * - Quarter = the 3 months ending at `end`; prior quarter = the 3 months before that.
 * - Fractions are returned as fractions (0.589 = 58.9%).
 * - An undefined result returns { value: null, reason } and displays as "n/m".
 */
import type { MonthInput, MetricResult } from "./types";

const ok = (value: number, note?: string): MetricResult => (note ? { value, note } : { value });
const nm = (reason: string, display?: string): MetricResult =>
  display ? { value: null, reason, display } : { value: null, reason };

function row(rows: MonthInput[], i: number): MonthInput {
  const r = rows[i];
  if (!r) throw new Error(`No month at index ${i}`);
  return r;
}
function sum(rows: MonthInput[], start: number, end: number, f: (r: MonthInput) => number): number {
  let t = 0;
  for (let i = Math.max(0, start); i <= end; i++) t += f(row(rows, i));
  return t;
}
/** Start index and length of the T12M window ending at `end` (shorter when data is shorter). */
export function t12mWindow(end: number): { start: number; months: number } {
  const months = Math.min(12, end + 1);
  return { start: end - months + 1, months };
}
/** Labels unannualized results calculated from a shorter trailing window. */
function trailing(value: number, end: number): MetricResult {
  const { months } = t12mWindow(end);
  return ok(value, months < 12 ? `${months}-month` : undefined);
}
function monthsNeeded(end: number, need: number): string {
  const have = end + 1;
  return `Needs ${need} months of data; ${have} entered (${need - have} more).`;
}

// ---------- ARR ----------

/** Beginning ARR of month i: month 1's entered Beginning ARR plus every prior month's movements. */
export function beginningArr(rows: MonthInput[], i: number): number {
  const first = row(rows, 0).beginningArr;
  return (
    first + sum(rows, 0, i - 1, (r) => r.newArr + r.expansionArr - r.contractionArr - r.churnedArr)
  );
}
/** Ending ARR = Beginning ARR + New + Expansion − Contraction − Churned. */
export function endingArr(rows: MonthInput[], i: number): number {
  const r = row(rows, i);
  return beginningArr(rows, i) + r.newArr + r.expansionArr - r.contractionArr - r.churnedArr;
}
/** MRR = Ending ARR ÷ 12. */
export function mrr(rows: MonthInput[], end: number): MetricResult {
  return ok(endingArr(rows, end) / 12);
}
export interface ArrBridge {
  begin: number;
  newArr: number;
  expansion: number;
  contraction: number;
  churn: number;
  end: number;
}
/** ARR bridge for months start..end. */
export function arrBridge(rows: MonthInput[], start: number, end: number): ArrBridge {
  return {
    begin: beginningArr(rows, start),
    newArr: sum(rows, start, end, (r) => r.newArr),
    expansion: sum(rows, start, end, (r) => r.expansionArr),
    contraction: sum(rows, start, end, (r) => r.contractionArr),
    churn: sum(rows, start, end, (r) => r.churnedArr),
    end: endingArr(rows, end),
  };
}
/** Net new ARR = New + Expansion − Contraction − Churned ARR over the period. */
export function netNewArr(rows: MonthInput[], start: number, end: number): number {
  return endingArr(rows, end) - beginningArr(rows, start);
}
/** ARR growth = Ending ARR ÷ Ending ARR 12 months earlier − 1. */
export function arrGrowth(rows: MonthInput[], end: number): MetricResult {
  if (end < 12) return nm(monthsNeeded(end, 13));
  const prior = endingArr(rows, end - 12);
  if (prior <= 0) return nm("ARR 12 months earlier is zero.");
  return ok(endingArr(rows, end) / prior - 1);
}

// ---------- Retention ----------

function retentionInputs(rows: MonthInput[], end: number) {
  const start = end - 11;
  return {
    base: endingArr(rows, end - 12),
    expansion: sum(rows, start, end, (r) => r.expansionArr),
    contraction: sum(rows, start, end, (r) => r.contractionArr),
    churn: sum(rows, start, end, (r) => r.churnedArr),
  };
}
/** GRR (T12M approximation) = (ARR 12 months ago − T12M contraction − T12M churn) ÷ ARR 12 months ago. */
export function grr(rows: MonthInput[], end: number): MetricResult {
  if (end < 12) return nm(monthsNeeded(end, 13));
  const x = retentionInputs(rows, end);
  if (x.base <= 0) return nm("ARR 12 months ago is zero.");
  return ok((x.base - x.contraction - x.churn) / x.base, "T12M approximation");
}
/** NRR (T12M approximation) = (ARR 12 months ago + T12M expansion − T12M contraction − T12M churn) ÷ ARR 12 months ago. */
export function nrr(rows: MonthInput[], end: number): MetricResult {
  if (end < 12) return nm(monthsNeeded(end, 13));
  const x = retentionInputs(rows, end);
  if (x.base <= 0) return nm("ARR 12 months ago is zero.");
  return ok((x.base + x.expansion - x.contraction - x.churn) / x.base, "T12M approximation");
}
/** Logo churn = churned customers over the T12M window ÷ customers at the start of the window. Annualized when under 12 months. */
export function logoChurn(rows: MonthInput[], end: number): MetricResult {
  const { start, months } = t12mWindow(end);
  const startCustomers = row(rows, start).customersStart;
  if (startCustomers <= 0) return nm("No customers at the start of the window.");
  const churned = sum(rows, start, end, (r) => r.churnedCustomers);
  const rate = churned / startCustomers;
  return months < 12 ? ok((rate * 12) / months, "annualized") : ok(rate);
}
/** Ending customers = customers at start of month + new − churned. */
export function endingCustomers(rows: MonthInput[], end: number): number {
  const r = row(rows, end);
  return r.customersStart + r.newCustomers - r.churnedCustomers;
}

// ---------- Unit economics ----------

/** Gross margin = (Revenue − Cost of revenue excl. AI − Product AI cost) ÷ Revenue, months start..end. */
export function grossMarginRange(rows: MonthInput[], start: number, end: number): MetricResult {
  const rev = sum(rows, start, end, (r) => r.revenue);
  if (rev <= 0) return nm("Revenue is zero.");
  const cogs = sum(rows, start, end, (r) => r.costOfRevenueExAi + r.productAiCost);
  return ok((rev - cogs) / rev);
}
/** Gross margin for the quarter ending at `end`. */
export function grossMargin(rows: MonthInput[], end: number): MetricResult {
  return grossMarginRange(rows, Math.max(0, end - 2), end);
}
/** Gross margin over the T12M window. */
export function grossMarginT12m(rows: MonthInput[], end: number): MetricResult {
  const result = grossMarginRange(rows, t12mWindow(end).start, end);
  return result.value === null ? result : trailing(result.value, end);
}
const PRIOR_Q = "Needs one prior quarter of S&M.";
function priorQuarterSm(rows: MonthInput[], end: number): number | null {
  if (end < 5) return null;
  return sum(rows, end - 5, end - 3, (r) => r.salesMarketing);
}
/** CAC (blended) = Prior-quarter S&M ÷ New customers this quarter. */
export function cac(rows: MonthInput[], end: number): MetricResult {
  const sm = priorQuarterSm(rows, end);
  if (sm === null) return nm(PRIOR_Q);
  const newCust = sum(rows, end - 2, end, (r) => r.newCustomers);
  if (newCust <= 0) return nm("No new customers this quarter.");
  return ok(sm / newCust);
}
/** CAC payback (months) = Prior-quarter S&M ÷ ((New ARR + Expansion ARR this quarter) × Gross margin ÷ 12). */
export function cacPayback(rows: MonthInput[], end: number): MetricResult {
  const sm = priorQuarterSm(rows, end);
  if (sm === null) return nm(PRIOR_Q);
  const gm = grossMargin(rows, end).value;
  if (gm === null || gm <= 0) return nm("Gross margin is zero or negative.");
  const added = sum(rows, end - 2, end, (r) => r.newArr + r.expansionArr);
  if (added <= 0) return nm("No new or expansion ARR this quarter.");
  return ok(sm / ((added * gm) / 12));
}
/** Magic number = Net new ARR this quarter ÷ Prior-quarter S&M. */
export function magicNumber(rows: MonthInput[], end: number): MetricResult {
  const sm = priorQuarterSm(rows, end);
  if (sm === null) return nm(PRIOR_Q);
  if (sm <= 0) return nm("Prior-quarter S&M is zero.");
  return ok(netNewArr(rows, end - 2, end) / sm);
}
/** LTV = (Ending ARR ÷ Ending customers) × T12M gross margin ÷ T12M logo churn. */
export function ltv(rows: MonthInput[], end: number): MetricResult {
  const customers = endingCustomers(rows, end);
  if (customers <= 0) return nm("No ending customers.");
  const gm = grossMarginT12m(rows, end).value;
  if (gm === null || gm <= 0) return nm("Gross margin is zero or negative.");
  const churn = logoChurn(rows, end);
  if (churn.value === null) return churn;
  if (churn.value <= 0) return nm("Logo churn is zero, so expected customer life is unbounded.");
  const v = ((endingArr(rows, end) / customers) * gm) / churn.value;
  return churn.note ? ok(v, churn.note) : ok(v);
}
/** LTV:CAC = LTV ÷ CAC. */
export function ltvToCac(rows: MonthInput[], end: number): MetricResult {
  const l = ltv(rows, end);
  if (l.value === null) return l;
  const c = cac(rows, end);
  if (c.value === null) return c;
  return ok(l.value / c.value, l.note);
}

// ---------- Efficiency and cash ----------

/** Net burn for one month = Prior ending cash − Ending cash + Financing inflows. */
function monthBurn(rows: MonthInput[], i: number): number {
  return row(rows, i - 1).endingCash - row(rows, i).endingCash + row(rows, i).financingInflows;
}
/** Net burn per month, null for month 1 (no prior cash balance). */
export function monthlyNetBurn(rows: MonthInput[]): (number | null)[] {
  return rows.map((_, i) => (i === 0 ? null : monthBurn(rows, i)));
}
/** Net burn (T12M) = Cash 12 months ago − Ending cash + T12M financing inflows. */
export function netBurn(rows: MonthInput[], end: number): MetricResult {
  if (end < 1) return nm(monthsNeeded(end, 2));
  const start = Math.max(1, end - 11);
  let t = 0;
  for (let i = start; i <= end; i++) t += monthBurn(rows, i);
  const months = end - start + 1;
  return months < 12 ? ok(t, `${months}-month`) : ok(t);
}
/** Burn multiple = T12M net burn ÷ T12M net new ARR. */
export function burnMultiple(rows: MonthInput[], end: number): MetricResult {
  if (end < 12) return nm(monthsNeeded(end, 13));
  const burn = netBurn(rows, end).value ?? 0;
  if (burn <= 0) return nm("No net burn: the company is cash-flow positive.", "Cash-flow positive");
  const nna = netNewArr(rows, end - 11, end);
  if (nna <= 0) return nm("Net new ARR is zero or negative.");
  return ok(burn / nna);
}
/** Runway (months) = Ending cash ÷ Average monthly net burn over the last three months. */
export function runway(rows: MonthInput[], end: number): MetricResult {
  if (end < 1) return nm(monthsNeeded(end, 2));
  const start = Math.max(1, end - 2);
  let t = 0;
  for (let i = start; i <= end; i++) t += monthBurn(rows, i);
  const avg = t / (end - start + 1);
  if (avg <= 0)
    return nm("Cash is flat or growing over the last three months.", "Cash-flow positive");
  return ok(row(rows, end).endingCash / avg);
}
/** FCF margin = (T12M operating cash flow − T12M capex) ÷ T12M revenue. */
export function fcfMargin(rows: MonthInput[], end: number): MetricResult {
  const { start } = t12mWindow(end);
  const rev = sum(rows, start, end, (r) => r.revenue);
  if (rev <= 0) return nm("Revenue is zero.");
  return trailing(sum(rows, start, end, (r) => r.operatingCashFlow - r.capex) / rev, end);
}
/** Rule of 40 = ARR growth + FCF margin. */
export function ruleOf40(rows: MonthInput[], end: number): MetricResult {
  if (end < 12) return nm(monthsNeeded(end, 13));
  const g = arrGrowth(rows, end);
  if (g.value === null) return g;
  const f = fcfMargin(rows, end);
  if (f.value === null) return f;
  return ok(g.value + f.value);
}
/** Opex per $ of net new ARR = T12M (S&M + Other opex) ÷ T12M net new ARR. */
export function opexPerNetNewArr(rows: MonthInput[], end: number): MetricResult {
  const { start } = t12mWindow(end);
  const nna = netNewArr(rows, start, end);
  if (nna <= 0) return nm("Net new ARR is zero or negative.");
  return trailing(sum(rows, start, end, (r) => r.salesMarketing + r.otherOpex) / nna, end);
}

// ---------- Productivity, resource mix, and AI ----------

function annualRevenue(rows: MonthInput[], end: number): { rev: number; months: number } {
  const { start, months } = t12mWindow(end);
  return { rev: (sum(rows, start, end, (r) => r.revenue) * 12) / months, months };
}
function averageFte(rows: MonthInput[], end: number): number {
  const { start, months } = t12mWindow(end);
  return sum(rows, start, end, (r) => r.endingFte) / months;
}
/** Revenue per employee = T12M revenue ÷ average of monthly ending FTE over the window. */
export function revenuePerEmployee(rows: MonthInput[], end: number): MetricResult {
  const fte = averageFte(rows, end);
  if (fte <= 0) return nm("No employees entered.");
  const { rev, months } = annualRevenue(rows, end);
  return months < 12 ? ok(rev / fte, "annualized") : ok(rev / fte);
}
/** ARR per employee = Ending ARR ÷ Ending FTE. */
export function arrPerEmployee(rows: MonthInput[], end: number): MetricResult {
  const fte = row(rows, end).endingFte;
  if (fte <= 0) return nm("No employees entered.");
  return ok(endingArr(rows, end) / fte);
}
/** Gross profit per employee = T12M gross profit ÷ average of monthly ending FTE over the window. */
export function grossProfitPerEmployee(rows: MonthInput[], end: number): MetricResult {
  const fte = averageFte(rows, end);
  if (fte <= 0) return nm("No employees entered.");
  const { start, months } = t12mWindow(end);
  const gp = sum(rows, start, end, (r) => r.revenue - r.costOfRevenueExAi - r.productAiCost);
  const annual = (gp * 12) / months;
  return months < 12 ? ok(annual / fte, "annualized") : ok(annual / fte);
}
/** People cost ratio = T12M people spend ÷ T12M revenue. */
export function peopleCostRatio(rows: MonthInput[], end: number): MetricResult {
  const { start } = t12mWindow(end);
  const rev = sum(rows, start, end, (r) => r.revenue);
  if (rev <= 0) return nm("Revenue is zero.");
  return trailing(sum(rows, start, end, (r) => r.peopleSpend) / rev, end);
}

export type ResourceClass = "People" | "Outsourced" | "AI" | "Systems" | "Other";
export const RESOURCE_CLASSES: ResourceClass[] = ["People", "Outsourced", "AI", "Systems", "Other"];

/** Spend by resource class for one month. AI includes product AI cost and operating AI spend. */
export function classSpend(r: MonthInput): Record<ResourceClass, number> {
  return {
    People: r.peopleSpend,
    Outsourced: r.outsourcedSpend,
    AI: r.operatingAiSpend + r.productAiCost,
    Systems: r.systemsSpend,
    Other: r.otherSpend,
  };
}
export interface ResourceMix {
  total: number;
  spend: Record<ResourceClass, number>;
  share: Record<ResourceClass, number>;
}
/** Resource mix = spend by class ÷ total spend (including cost of revenue), T12M. */
export function resourceMix(rows: MonthInput[], end: number): ResourceMix | null {
  const { start } = t12mWindow(end);
  const spend: Record<ResourceClass, number> = {
    People: 0,
    Outsourced: 0,
    AI: 0,
    Systems: 0,
    Other: 0,
  };
  for (let i = start; i <= end; i++) {
    const c = classSpend(row(rows, i));
    for (const k of RESOURCE_CLASSES) spend[k] += c[k];
  }
  const total = RESOURCE_CLASSES.reduce((t, k) => t + spend[k], 0);
  if (total <= 0) return null;
  const share = { People: 0, Outsourced: 0, AI: 0, Systems: 0, Other: 0 } as Record<
    ResourceClass,
    number
  >;
  for (const k of RESOURCE_CLASSES) share[k] = spend[k] / total;
  return { total, spend, share };
}
/** Total AI spend = T12M product AI cost + T12M operating AI spend. */
export function totalAiSpend(
  rows: MonthInput[],
  end: number,
): { total: number; product: number; operating: number } {
  const { start } = t12mWindow(end);
  const product = sum(rows, start, end, (r) => r.productAiCost);
  const operating = sum(rows, start, end, (r) => r.operatingAiSpend);
  return { total: product + operating, product, operating };
}
/** AI cost ratio = Total AI spend ÷ Revenue, T12M. */
export function aiCostRatio(rows: MonthInput[], end: number): MetricResult {
  const { start } = t12mWindow(end);
  const rev = sum(rows, start, end, (r) => r.revenue);
  if (rev <= 0) return nm("Revenue is zero.");
  return trailing(totalAiSpend(rows, end).total / rev, end);
}
/** AI margin drag (points) = Product AI cost ÷ Revenue, T12M. */
export function aiMarginDrag(rows: MonthInput[], end: number): MetricResult {
  const { start } = t12mWindow(end);
  const rev = sum(rows, start, end, (r) => r.revenue);
  if (rev <= 0) return nm("Revenue is zero.");
  return trailing(sum(rows, start, end, (r) => r.productAiCost) / rev, end);
}
/** Gross margin ex-AI = (Revenue − Cost of revenue excl. AI) ÷ Revenue, T12M. */
export function grossMarginExAi(rows: MonthInput[], end: number): MetricResult {
  const { start } = t12mWindow(end);
  const rev = sum(rows, start, end, (r) => r.revenue);
  if (rev <= 0) return nm("Revenue is zero.");
  return trailing((rev - sum(rows, start, end, (r) => r.costOfRevenueExAi)) / rev, end);
}

/** T12M contraction + churned ARR, the dollars lost from the starting base. */
export function retentionLoss(rows: MonthInput[], end: number): number {
  const { start } = t12mWindow(end);
  return sum(rows, start, end, (r) => r.contractionArr + r.churnedArr);
}
