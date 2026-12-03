import { describe, expect, it } from "vitest";
import sample from "@/data/larkspur.json";
import * as M from "@/lib/metrics";
import { buildReport } from "@/lib/report";
import { validate } from "@/lib/validation";
import type { MetricId } from "@/lib/definitions";

describe("BS-006 synthetic regressions (not Stillwater or Copperline fixtures)", () => {
  it("carries ARR forward and ignores later typed beginning ARR", () => {
    const rows = sample.rows.map((r) => ({ ...r }));
    const june = rows.find((r) => r.month === "2026-06");
    if (!june) throw new Error("June must exist in the sample");
    june.beginningArr += 100_000;
    expect(M.endingArr(rows, rows.length - 1)).toBe(9_961_000);
    expect(validate(rows).filter((w) => w.kind === "arr").length).toBeGreaterThan(0);
  });

  for (const increment of [0, 10_000]) {
    it(`displays Cash-flow positive for ${increment === 0 ? "zero" : "negative"} net burn`, () => {
      const rows = sample.rows.map((r, i) => ({
        ...r,
        endingCash: 1_000_000 + i * increment,
        financingInflows: 0,
      }));
      const report = buildReport(
        { companyName: "Synthetic profitable company", rows },
        12,
        "5to20",
        false,
      );
      expect(M.netBurn(rows, 12).value).toBe(increment === 0 ? 0 : -12 * increment);
      expect(report.tiles.burnMultiple.value).toBe("Cash-flow positive");
      expect(report.tiles.burnMultiple.result.reason).toBe(
        "No net burn: the company is cash-flow positive.",
      );
      expect(report.tiles.runway.value).toBe("Cash-flow positive");
    });
  }

  it("does not turn a short-period burn multiple into a cash-flow-positive result", () => {
    const rows = sample.rows
      .slice(0, 6)
      .map((r) => ({ ...r, endingCash: 1_000_000, financingInflows: 0 }));
    expect(M.burnMultiple(rows, 5).display).toBeUndefined();
    expect(M.burnMultiple(rows, 5).reason).toBe("Needs 13 months of data; 6 entered (7 more).");
  });

  const partialIds: MetricId[] = [
    "netNewArr",
    "arrBridge",
    "fcfMargin",
    "opexPerNna",
    "peopleCostRatio",
    "resourceMix",
    "totalAiSpend",
    "aiCostRatio",
    "aiMarginDrag",
    "gmExAi",
  ];
  for (const id of partialIds) {
    it(`labels partial ${id} as 6-month`, () => {
      const report = buildReport(
        { companyName: "Synthetic partial company", rows: sample.rows.slice(0, 6) },
        5,
        "5to20",
        false,
      );
      expect(report.tiles[id].result.value).not.toBeNull();
      expect(report.tiles[id].result.note).toBe("6-month");
    });
  }

  it("labels opex in the engine without changing its calculation", () => {
    const rows = sample.rows.slice(0, 6);
    const spend = rows.reduce((n, r) => n + r.salesMarketing + r.otherOpex, 0);
    expect(M.opexPerNetNewArr(rows, 5)).toEqual({
      value: spend / M.netNewArr(rows, 0, 5),
      note: "6-month",
    });
  });

  it("counts only cash-balance intervals in a partial net-burn note", () => {
    expect(M.netBurn(sample.rows.slice(0, 6), 5).note).toBe("5-month");
  });

  for (const id of [
    "logoChurn",
    "ltv",
    "ltvToCac",
    "revenuePerEmployee",
    "gpPerEmployee",
  ] as const) {
    it(`keeps ${id} annualized for a short period`, () => {
      const report = buildReport(
        { companyName: "Synthetic partial company", rows: sample.rows.slice(0, 6) },
        5,
        "5to20",
        false,
      );
      expect(report.tiles[id].result.value).not.toBeNull();
      expect(report.tiles[id].result.note).toBe("annualized");
    });
  }

  it("leaves full trailing periods and quarter/latest-month results unlabelled", () => {
    const full = buildReport(sample, 12, "5to20", false);
    for (const id of partialIds) expect(full.tiles[id].result.note, id).toBeUndefined();
    const partial = buildReport(sample, 5, "5to20", false);
    for (const id of [
      "endingArr",
      "mrr",
      "grossMargin",
      "cac",
      "cacPayback",
      "magicNumber",
      "arrPerEmployee",
    ] as const) {
      expect(partial.tiles[id].result.note, id).toBeUndefined();
    }
  });
});
