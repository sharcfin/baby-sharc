/** Unlicensed rules of thumb shared by opportunities, reads and board watch items. */
export const THRESHOLDS = {
  cacPayback: { dir: "above", limit: 24, threshold: "over 24 months" },
  burnMultiple: { dir: "above", limit: 2, threshold: "above 2.0x" },
  nrr: { dir: "below", limit: 1, threshold: "below 100%" },
  grr: { dir: "below", limit: 0.85, threshold: "below 85%" },
  grossMargin: { dir: "below", limit: 0.7, threshold: "below 70%" },
  aiCostRatio: { dir: "above", limit: 0.15, threshold: "above 15% of revenue" },
  ltvToCac: { dir: "below", limit: 3, threshold: "below 3x" },
  magicNumber: { dir: "below", limit: 0.75, severe: 0.5, threshold: "under 0.75" },
  ruleOf40: { dir: "below", limit: 0.4, threshold: "under 40%" },
  runway: { dir: "below", limit: 18, planning: 24, threshold: "under 18 months" },
} as const;

export type OpportunityMetric = keyof typeof THRESHOLDS;

export function crossesThreshold(id: OpportunityMetric, value: number | null): boolean {
  if (value === null || !Number.isFinite(value)) return false;
  const rule = THRESHOLDS[id];
  return rule.dir === "above" ? value > rule.limit : value < rule.limit;
}

export function opportunitySeverity(id: OpportunityMetric, value: number): "severe" | "watch" {
  return id === "magicNumber" && value < THRESHOLDS.magicNumber.severe ? "severe" : "watch";
}
