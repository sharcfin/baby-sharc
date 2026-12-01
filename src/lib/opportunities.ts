/**
 * Rule-based efficiency opportunities. Fixed rule-of-thumb thresholds, no AI and
 * no benchmark data. Each rule fires when a metric is past its threshold; rules
 * are ranked by how far past (relative gap), largest first.
 */
import type { MetricId } from "./definitions";
import type { Report } from "./report";

export interface Opportunity {
  id: MetricId;
  title: string;
  value: string;
  why: string;
  fixes: string[];
  /** Relative distance past the threshold, used for ranking. */
  gap: number;
}

interface Rule {
  id: MetricId;
  /** "above": bad when value > limit. "below": bad when value < limit. */
  dir: "above" | "below";
  limit: number;
  title: string;
  threshold: string;
  why: string;
  fixes: string[];
}

export const RULES: Rule[] = [
  { id: "cacPayback", dir: "above", limit: 24, title: "CAC payback is slow", threshold: "over 24 months",
    why: "Each new customer takes more than two years of gross profit to earn back what it cost to win.",
    fixes: ["Shift spend toward the channels with the shortest payback", "Raise entry pricing or contract minimums", "Cut sales cycle length with tighter qualification"] },
  { id: "burnMultiple", dir: "above", limit: 2, title: "Burn multiple is high", threshold: "above 2x",
    why: "You burn more than $2 of cash for every $1 of net new ARR.",
    fixes: ["Pause hiring in teams not tied to pipeline or retention", "Trim spend with no clear ARR link", "Focus on expansion, which costs less than new logos"] },
  { id: "nrr", dir: "below", limit: 1, title: "Net revenue retention is under 100%", threshold: "below 100%",
    why: "Your existing customers are shrinking as a group, so growth has to come entirely from new logos.",
    fixes: ["Find the accounts that churned or contracted and the common cause", "Add usage or seat-based expansion paths", "Put customer success on the at-risk accounts first"] },
  { id: "grr", dir: "below", limit: 0.85, title: "Gross revenue retention is low", threshold: "below 85%",
    why: "More than 15% of starting ARR is lost to churn and downgrades each year.",
    fixes: ["Review onboarding for accounts that churn in year one", "Tighten your ideal customer profile", "Offer annual terms to the most at-risk segment"] },
  { id: "grossMargin", dir: "below", limit: 0.7, title: "Gross margin is thin", threshold: "below 70%",
    why: "Less than 70 cents of each revenue dollar is left after cost of revenue, which limits what you can reinvest.",
    fixes: ["Audit hosting and model inference costs per customer", "Move support work to self-serve where possible", "Reprice the lowest-margin plans"] },
  { id: "aiCostRatio", dir: "above", limit: 0.15, title: "AI spend is a large share of revenue", threshold: "above 15% of revenue",
    why: "AI costs are growing into a major cost line and pull directly on margin.",
    fixes: ["Route simple requests to smaller, cheaper models", "Cache repeated prompts and results", "Price AI-heavy features to cover their cost"] },
  { id: "ltvToCac", dir: "below", limit: 3, title: "LTV to CAC is under 3x", threshold: "below 3x",
    why: "Lifetime gross profit per customer is less than three times what it costs to acquire them.",
    fixes: ["Lower acquisition cost in the weakest channels", "Raise retention to lengthen customer lifetime", "Grow average contract value"] },
  { id: "magicNumber", dir: "below", limit: 0.7, title: "Sales efficiency is low", threshold: "magic number below 0.7",
    why: "Each dollar of sales and marketing adds less than 70 cents of new annualized revenue.",
    fixes: ["Cut programs with weak pipeline conversion", "Improve win rates before adding headcount", "Lean on expansion revenue"] },
  { id: "ruleOf40", dir: "below", limit: 0.4, title: "Below the Rule of 40", threshold: "under 40%",
    why: "Growth rate plus profit margin is under 40%, the common bar for a healthy SaaS company.",
    fixes: ["Decide whether to push growth or margin, then cut what serves neither", "Review the largest cost lines for slack"] },
  { id: "runway", dir: "below", limit: 18, title: "Runway is short", threshold: "under 18 months",
    why: "At the current burn rate, cash runs out in under 18 months, which leaves little room to raise.",
    fixes: ["Model a lower-burn plan now", "Start fundraising or bridge talks early", "Collect annual payments upfront"] },
];

export function findOpportunities(report: Report, limit = 3): Opportunity[] {
  const out: Opportunity[] = [];
  for (const r of RULES) {
    const tile = report.tiles[r.id];
    const v = tile?.result.value;
    if (v === null || v === undefined || !Number.isFinite(v)) continue;
    const bad = r.dir === "above" ? v > r.limit : v < r.limit;
    if (!bad) continue;
    const gap = Math.abs(v - r.limit) / Math.abs(r.limit);
    out.push({ id: r.id, title: r.title, value: `${tile.value} (rule of thumb: ${r.threshold})`, why: r.why, fixes: r.fixes, gap });
  }
  return out.sort((a, b) => b.gap - a.gap).slice(0, limit);
}
