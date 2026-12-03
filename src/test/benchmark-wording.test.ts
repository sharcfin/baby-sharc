import { describe, expect, it } from "vitest";
import sample from "@/data/larkspur.json";
import { getBand, positionOf, type Band } from "@/lib/benchmarks";
import { buildReport, positionPhrase } from "@/lib/report";
import type { Dataset } from "@/lib/types";

const hi: Band = { p25: 1, median: 2, p75: 3, lowerIsBetter: false, allStages: true };
const lo: Band = { ...hi, lowerIsBetter: true };

describe("median comparison wording follows metric direction", () => {
  it("higher is better, above", () =>
    expect(positionPhrase("nrr", "aboveMedian", hi, "lt5", 2.5)).toMatch(
      /^above the all-stage median/,
    ));
  it("higher is better, below", () =>
    expect(positionPhrase("nrr", "belowMedian", hi, "lt5", 1.5)).toMatch(
      /^below the all-stage median/,
    ));
  it("CAC payback, above", () =>
    expect(positionPhrase("cacPayback", "belowMedian", lo, "lt5", 2.5)).toMatch(
      /^longer than the/,
    ));
  it("CAC payback, below", () =>
    expect(positionPhrase("cacPayback", "aboveMedian", lo, "lt5", 1.5)).toMatch(
      /^shorter than the/,
    ));
  it("cost or ratio, above", () =>
    expect(positionPhrase("burnMultiple", "belowMedian", lo, "lt5", 2.5)).toMatch(
      /^higher than the/,
    ));
  it("cost or ratio, below", () =>
    expect(positionPhrase("burnMultiple", "aboveMedian", lo, "lt5", 1.5)).toMatch(
      /^lower than the/,
    ));
});

describe("Larkspur reads with benchmarks", () => {
  const ds = sample as Dataset;
  const report = buildReport(ds, ds.rows.length - 1, "5to20", true);
  it("CAC payback reads longer than the median", () =>
    expect(report.tiles.cacPayback.read).toContain("18.5 months, longer than the"));
  it("burn multiple reads higher than the median", () =>
    expect(report.tiles.burnMultiple.read).toContain("higher than the"));
});

describe("under-$5M ARR per employee band", () => {
  it("has no p25 and still places values by median", () => {
    const band = getBand("arrPerEmployee", "lt5")!;
    expect(band.p25).toBeNull();
    expect(band.median).toBe(100_000);
    expect(positionOf(50_000, band)).toBe("belowMedian");
    expect(positionOf(200_000, band)).toBe("top");
  });
});
