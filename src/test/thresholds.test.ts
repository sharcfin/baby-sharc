import { describe, expect, it } from "vitest";
import sample from "@/data/larkspur.json";
import { buildBoardSummary } from "@/lib/boardSummary";
import { findOpportunities } from "@/lib/opportunities";
import { buildReport } from "@/lib/report";
import {
  crossesThreshold,
  opportunitySeverity,
  THRESHOLDS,
  type OpportunityMetric,
} from "@/lib/thresholds";
import type { Dataset } from "@/lib/types";

const ds = sample as Dataset;
const report = buildReport(ds, ds.rows.length - 1, "5to20", false);
const ids: OpportunityMetric[] = [
  "magicNumber",
  "grr",
  "ruleOf40",
  "runway",
  "burnMultiple",
  "nrr",
];

function checkRule(id: OpportunityMetric, boundary: number, breached: number) {
  expect(THRESHOLDS[id].limit).toBe(boundary);
  expect(crossesThreshold(id, boundary)).toBe(false);
  expect(crossesThreshold(id, breached)).toBe(true);
  const tiles = { ...report.tiles };
  for (const metric of ids) {
    tiles[metric] = { ...tiles[metric], result: { value: THRESHOLDS[metric].limit } };
  }
  const clean = { ...report, tiles };
  expect(findOpportunities(clean, 99).some((o) => o.id === id)).toBe(false);
  const baseline = buildBoardSummary(clean, "December 1, 2026");
  const changed = {
    ...clean,
    tiles: { ...tiles, [id]: { ...tiles[id], result: { value: breached } } },
  };
  expect(findOpportunities(changed, 99).some((o) => o.id === id)).toBe(true);
  expect(baseline.watchItems).toHaveLength(1);
  expect(buildBoardSummary(changed, "December 1, 2026").watchItems).toHaveLength(1);
  // A concrete breached value must replace the no-watch state, not leave it unchanged.
  expect(buildBoardSummary(changed, "December 1, 2026").watchItems).not.toEqual(
    baseline.watchItems,
  );
}

describe("shared BS-005 thresholds", () => {
  it("flags magic number below 0.75", () => checkRule("magicNumber", 0.75, 0.74));
  it("uses the severe magic-number tier only below 0.5", () => {
    expect(THRESHOLDS.magicNumber.severe).toBe(0.5);
    expect(opportunitySeverity("magicNumber", 0.49)).toBe("severe");
    expect(opportunitySeverity("magicNumber", 0.5)).toBe("watch");
  });
  it("flags GRR below 85%", () => checkRule("grr", 0.85, 0.84));
  it("flags Rule of 40 below 40%", () => checkRule("ruleOf40", 0.4, 0.39));
  it("flags runway below 18 months", () => checkRule("runway", 18, 17.9));
  it("flags burn multiple above 2.0x", () => checkRule("burnMultiple", 2, 2.01));
  it("flags NRR below 100%", () => checkRule("nrr", 1, 0.99));
});
