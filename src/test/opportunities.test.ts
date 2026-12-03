import { describe, expect, it } from "vitest";
import sample from "@/data/larkspur.json";
import { findOpportunities } from "@/lib/opportunities";
import { buildReport } from "@/lib/report";
import type { Dataset } from "@/lib/types";

const ds = sample as Dataset;
const report = buildReport(ds, ds.rows.length - 1, "5to20", false);
const withValue = (id: string, value: number | null) => ({
  ...report,
  tiles: {
    ...report.tiles,
    [id]: { ...report.tiles[id as keyof typeof report.tiles], result: { value } },
  },
});

describe("opportunities", () => {
  it("returns at most three, ranked by gap", () => {
    const base = withValue("runway", 1);
    const r = {
      ...base,
      tiles: { ...base.tiles, cacPayback: { ...base.tiles.cacPayback, result: { value: 30 } } },
    };
    const ops = findOpportunities(r);
    expect(ops.length).toBeLessThanOrEqual(3);
    for (let i = 1; i < ops.length; i++) {
      const previous = ops[i - 1];
      const current = ops[i];
      if (previous && current) expect(previous.gap).toBeGreaterThanOrEqual(current.gap);
    }
  });
  it("ranks Larkspur as Rule of 40, magic number, then gross revenue retention", () => {
    expect(findOpportunities(report).map((o) => o.id)).toEqual(["ruleOf40", "magicNumber", "grr"]);
  });
  it("fires CAC payback over 24 months but not at 24", () => {
    expect(
      findOpportunities(withValue("cacPayback", 30), 99).some((o) => o.id === "cacPayback"),
    ).toBe(true);
    expect(
      findOpportunities(withValue("cacPayback", 24), 99).some((o) => o.id === "cacPayback"),
    ).toBe(false);
  });
  it("skips metrics that are not meaningful", () => {
    expect(findOpportunities(withValue("nrr", null), 99).some((o) => o.id === "nrr")).toBe(false);
  });
});
