import { describe, expect, it } from "vitest";
import sample from "@/data/larkspur.json";
import { getBand, positionOf, type Band } from "@/lib/benchmarks";
import { parseCsv, toCsv } from "@/lib/csv";
import { buildReport } from "@/lib/report";
import type { Dataset, MonthInput } from "@/lib/types";
import { functionTotal, summarizeWarnings, validate } from "@/lib/validation";

const ds = sample as Dataset;
const END = ds.rows.length - 1;

describe("reconciliation checks", () => {
  it("Larkspur reconciles every month", () => {
    expect(validate(ds.rows)).toEqual([]);
  });
  it("flags an ARR bridge break and a spend gap above 1%", () => {
    const rows = ds.rows.map((r) => ({ ...r }));
    rows[3]!.newArr += 10_000;
    rows[5]!.peopleSpend += 50_000;
    const w = validate(rows);
    expect(w.map((x) => `${x.month}:${x.kind}`)).toEqual(["2026-03:arr", "2026-05:spend"]);
  });
  it("does not flag a spend gap of 1% or less", () => {
    const rows = ds.rows.map((r) => ({ ...r }));
    rows[5]!.peopleSpend += 5_000;
    expect(validate(rows)).toEqual([]);
  });
});

describe("benchmark positions", () => {
  it("lower-is-better metrics flip direction", () => {
    // Synthetic band: the repo holds no licensed benchmark figures.
    const band: Band = { p25: 1.0, median: 2.0, p75: 3.0, lowerIsBetter: true, allStages: false };
    expect(positionOf(0.5, band)).toBe("top");
    expect(positionOf(2.5, band)).toBe("belowMedian");
    expect(positionOf(3.5, band)).toBe("bottom");
  });
  it("licensed figures produce stage bands, with all-stages fallback", () => {
    expect(getBand("burnMultiple", "5to20")).toMatchObject({
      p25: 0.6,
      median: 1.3,
      p75: 1.7,
      lowerIsBetter: true,
      allStages: false,
    });
    expect(getBand("grossMargin", "20to50")).toMatchObject({ median: 0.8, allStages: true });
  });
});

describe("reads", () => {
  it("renders spec examples with Larkspur values", () => {
    const r = buildReport(ds, END, "5to20", false);
    expect(r.tiles.burnMultiple.read).toBe("You burn $1.58 for each $1 of net new ARR.");
    expect(r.tiles.aiMarginDrag.read).toBe(
      "Product AI cost takes 8.5 points of gross margin; ex-AI gross margin is 86.0%.",
    );
    expect(r.tiles.arrGrowth.read).toBe("ARR grew 58.9% year over year.");
  });
  it("Framework metrics never get a position phrase", () => {
    const r = buildReport(ds, END, "5to20", true);
    expect(r.tiles.aiCostRatio.position).toBeNull();
  });
  it("omits position phrases when benchmarks are hidden", () => {
    const r = buildReport(ds, END, "5to20", false);
    expect(r.tiles.burnMultiple.read).toBe("You burn $1.58 for each $1 of net new ARR.");
  });
});

describe("CSV", () => {
  it("round-trips the sample", () => {
    const parsed = parseCsv(toCsv(ds.rows));
    expect(parsed.ok && (parsed.rows as MonthInput[])).toEqual(ds.rows);
  });
  it("rejects a bad month", () => {
    expect(parseCsv("month,new_arr\n2026/01,5").ok).toBe(false);
  });
});

describe("upload validity checks", () => {
  const base = toCsv(ds.rows.slice(0, 2)).trim().split("\n");
  const withTotal = (vals: string[]) =>
    [`${base[0]},total_spend`, ...base.slice(1).map((l, i) => `${l},${vals[i] ?? ""}`)].join("\n");
  it("skips total and subtotal rows", () => {
    const res = parseCsv(`${withTotal(["", ""])}\nTotal\nSubtotal\n`);
    expect(res.ok && res.rows.map((r) => r.month)).toEqual([ds.rows[0]!.month, ds.rows[1]!.month]);
    expect(res.ok && res.notes.some((n) => n.startsWith("Skipped 2 total"))).toBe(true);
  });
  it("flags a supplied total that is off by more than 1%", () => {
    const res = parseCsv(withTotal(["50", String(functionTotal(ds.rows[1]!))]));
    expect(
      res.ok &&
        res.notes.some(
          (n) =>
            n.includes("total spend differs") &&
            n.includes(ds.rows[0]!.month) &&
            !n.includes(ds.rows[1]!.month),
        ),
    ).toBe(true);
  });
  it("flags missing months, negatives and a broken customer count", () => {
    const rows = ds.rows.map((r) => ({ ...r }));
    rows[2]!.newArr = -1;
    rows[4]!.customersStart += 1;
    rows.splice(8, 1);
    const kinds = validate(rows).map((w) => `${w.month}:${w.kind}`);
    expect(kinds).toContain(`${rows[2]!.month}:data`);
    expect(kinds).toContain(`${rows[3]!.month}:customers`);
    expect(kinds).toContain(`${rows[7]!.month}:data`);
  });
});

describe("warning summary", () => {
  it("groups issues into invalid, missing and totals, including upload total mismatches", () => {
    const rows = ds.rows.map((r) => ({ ...r }));
    rows[2]!.newArr = -1;
    rows.splice(8, 1);
    const s = summarizeWarnings(validate(rows), 2);
    expect(s.map((l) => l.category)).toEqual(["invalid", "missing", "totals"]);
    expect(s.find((l) => l.category === "totals")!.count).toBeGreaterThanOrEqual(2);
  });
  it("is empty for clean data", () => {
    expect(summarizeWarnings(validate(ds.rows))).toEqual([]);
  });
});
