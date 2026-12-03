import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import sample from "@/data/larkspur.json";
import { parseCsv } from "@/lib/csv";
import * as M from "@/lib/metrics";
import { buildReport } from "@/lib/report";
import { findOpportunities } from "@/lib/opportunities";
import type { MetricId } from "@/lib/definitions";

function fixture(name: string) {
  const parsed = parseCsv(readFileSync(path.resolve(__dirname, `fixtures/${name}.csv`), "utf8"));
  if (!parsed.ok) throw new Error(parsed.error);
  return parsed.rows;
}

const stillwater = fixture("stillwater-edge-cases");
const copperline = fixture("copperline-profitable");
const sw = buildReport({ companyName: "Stillwater", rows: stillwater }, 9, "lt5", false);
const cp = buildReport({ companyName: "Copperline", rows: copperline }, 12, "20to50", false);
const pct = (n: number | null) => (n === null ? null : (n * 100).toFixed(1));

describe("Stillwater BS-006 expected results", () => {
  it("reports exactly the shortfall, June ARR break and July spend gap", () => {
    expect(sw.warnings.map((w) => [w.month, w.kind])).toEqual([
      ["2026-03", "data"],
      ["2026-06", "arr"],
      ["2026-07", "spend"],
    ]);
  });
  it("ignores later beginning-ARR entries and ends at $2,805,000", () => {
    expect(M.endingArr(stillwater, 9)).toBe(2_805_000);
    expect(sw.warnings.filter((w) => w.kind === "arr").map((w) => w.month)).toEqual(["2026-06"]);
  });
  for (const id of ["arrGrowth", "grr", "nrr", "ruleOf40", "burnMultiple"] as const) {
    it(`${id} needs 13 months`, () => {
      expect(sw.tiles[id].value).toBe("n/m");
      expect(sw.tiles[id].result.reason).toBe("Needs 13 months of data; 10 entered (3 more).");
    });
  }
  it("CAC is n/m without new customers", () => {
    expect(sw.tiles.cac.result).toEqual({ value: null, reason: "No new customers this quarter." });
  });
  it("CAC payback is n/m with negative quarterly margin", () => {
    expect(sw.tiles.cacPayback.result).toEqual({
      value: null,
      reason: "Gross margin is zero or negative.",
    });
  });
  it("magic number is -0.50", () => {
    expect(sw.tiles.magicNumber.result.value).toBe(-0.5);
  });
  it("logo churn is 23.0%, annualized", () => {
    expect(pct(sw.tiles.logoChurn.result.value)).toBe("23.0");
    expect(sw.tiles.logoChurn.result.note).toBe("annualized");
  });
  it("LTV uses the available-period margin and is $11,161, annualized", () => {
    expect(Math.round(sw.tiles.ltv.result.value ?? 0)).toBe(11_161);
    expect(sw.tiles.ltv.result.note).toBe("annualized");
  });
  it("runway is 5.1 months", () => {
    expect(sw.tiles.runway.result.value?.toFixed(1)).toBe("5.1");
  });
  it("opex per dollar of net new ARR is 9.88 with a 10-month note", () => {
    expect(sw.tiles.opexPerNna.result.value?.toFixed(2)).toBe("9.88");
    expect(sw.tiles.opexPerNna.result.note).toBe("10-month");
  });
  it("ranks AI spend, sales efficiency, gross margin, then runway", () => {
    expect(findOpportunities(sw, 10).map((o) => o.id)).toEqual([
      "aiCostRatio",
      "magicNumber",
      "grossMargin",
      "runway",
    ]);
    expect(findOpportunities(sw).map((o) => o.id)).toEqual([
      "aiCostRatio",
      "magicNumber",
      "grossMargin",
    ]);
  });
});

describe("Copperline BS-006 expected results", () => {
  it("has no reconciliation warnings", () => {
    expect(cp.warnings).toEqual([]);
  });
  it("ends at $25,345,000 ARR", () => {
    expect(cp.tiles.endingArr.result.value).toBe(25_345_000);
  });
  for (const [id, value] of [
    ["arrGrowth", "36.5"],
    ["grr", "99.0"],
    ["nrr", "109.4"],
    ["ruleOf40", "71.1"],
  ] satisfies [MetricId, string][]) {
    it(`${id} is ${value}%`, () => {
      expect(pct(cp.tiles[id].result.value)).toBe(value);
    });
  }
  it("LTV is n/m for zero churn", () => {
    expect(cp.tiles.logoChurn.result.value).toBe(0);
    expect(cp.tiles.ltv.result).toEqual({
      value: null,
      reason: "Logo churn is zero, so expected customer life is unbounded.",
    });
  });
  for (const id of ["burnMultiple", "runway"] as const) {
    it(`${id} displays Cash-flow positive and retains its reason`, () => {
      expect(cp.tiles[id].value).toBe("Cash-flow positive");
      expect(cp.tiles[id].result.reason).toBe(
        id === "burnMultiple"
          ? "No net burn: the company is cash-flow positive."
          : "Cash is flat or growing over the last three months.",
      );
    });
  }
  it("triggers no efficiency opportunities", () => {
    expect(findOpportunities(cp, 10)).toEqual([]);
  });
});

describe("Larkspur CSV import baseline", () => {
  it("re-imports the distributed CSV without changing any inputs", () => {
    expect(fixture("larkspur-sample")).toEqual(sample.rows);
  });
});
