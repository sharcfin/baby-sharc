import { describe, expect, it } from "vitest";
import sample from "@/data/larkspur.json";
import * as M from "@/lib/metrics";
import type { MonthInput } from "@/lib/types";

const rows = sample.rows as MonthInput[];
const END = rows.length - 1; // Dec 2026
const r1 = (x: number | null) => (x === null ? null : Math.round(x * 1000) / 10); // fraction -> % to 1dp
const v = (x: { value: number | null }) => x.value;

describe("Larkspur expected values (calendar 2026)", () => {
  it("growth", () => {
    expect(M.endingArr(rows, END)).toBe(9_961_000);
    expect(r1(v(M.arrGrowth(rows, END)))).toBe(58.9);
    expect(M.netNewArr(rows, 1, END)).toBe(3_691_000);
  });
  it("retention", () => {
    expect(r1(v(M.grr(rows, END)))).toBe(83.4);
    expect(r1(v(M.nrr(rows, END)))).toBe(104.7);
    expect(r1(v(M.logoChurn(rows, END)))).toBe(10.7);
    expect(M.endingCustomers(rows, END)).toBe(418);
  });
  it("unit economics", () => {
    expect(r1(v(M.grossMargin(rows, END)))).toBe(77.5);
    expect(r1(v(M.grossMarginT12m(rows, END)))).toBe(77.5);
    expect(Math.round(v(M.cac(rows, END))!)).toBe(40_722);
    expect(v(M.cacPayback(rows, END))!.toFixed(1)).toBe("18.5");
    expect(v(M.magicNumber(rows, END))!.toFixed(2)).toBe("0.65");
    expect(Math.round(v(M.ltv(rows, END))!)).toBe(172_893);
    expect(v(M.ltvToCac(rows, END))!.toFixed(2)).toBe("4.25");
  });
  it("efficiency and cash", () => {
    expect(v(M.netBurn(rows, END))).toBe(5_846_000);
    expect(v(M.burnMultiple(rows, END))!.toFixed(2)).toBe("1.58");
    expect(v(M.runway(rows, END))!.toFixed(1)).toBe("26.3");
    expect(r1(v(M.fcfMargin(rows, END)))).toBe(-70.2);
    expect(r1(v(M.ruleOf40(rows, END)))).toBe(-11.3);
    expect(v(M.opexPerNetNewArr(rows, END))!.toFixed(2)).toBe("3.30");
  });
  it("productivity, resource mix, and AI", () => {
    expect(Math.round(v(M.revenuePerEmployee(rows, END))!)).toBe(181_022);
    expect(Math.round(v(M.arrPerEmployee(rows, END))!)).toBe(203_286);
    expect(Math.round(v(M.grossProfitPerEmployee(rows, END))!)).toBe(140_261);
    expect(r1(v(M.peopleCostRatio(rows, END)))).toBe(96.1);
    const mix = M.resourceMix(rows, END)!;
    expect(mix.total).toBe(14_053_000);
    expect(
      [
        mix.share.People,
        mix.share.Outsourced,
        mix.share.AI,
        mix.share.Systems,
        mix.share.Other,
      ].map(r1),
    ).toEqual([57.0, 7.1, 7.1, 18.1, 10.8]);
    expect(M.totalAiSpend(rows, END).total).toBe(995_000);
    expect(r1(v(M.aiCostRatio(rows, END)))).toBe(11.9);
    expect(r1(v(M.aiMarginDrag(rows, END)))).toBe(8.5);
    expect(r1(v(M.grossMarginExAi(rows, END)))).toBe(86.0);
  });
});

const base = rows[1]!;
const mk = (n: number, patch: Partial<MonthInput> = {}): MonthInput[] =>
  Array.from({ length: n }, (_, i) => ({
    ...base,
    month: `2026-${String(i + 1).padStart(2, "0")}`,
    ...patch,
  }));

describe("n/m cases", () => {
  it("under 13 months: ARR growth, T12M retention, Rule of 40, burn multiple", () => {
    const short = rows.slice(1);
    const e = short.length - 1;
    for (const f of [M.arrGrowth, M.grr, M.nrr, M.ruleOf40, M.burnMultiple]) {
      const r = f(short, e);
      expect(r.value).toBeNull();
      expect(r.reason).toMatch(/Needs 13 months/);
    }
  });
  it("runs with one month", () => {
    const one = rows.slice(0, 1);
    expect(M.endingArr(one, 0)).toBe(6_270_000);
    expect(M.cac(one, 0).value).toBeNull();
  });
  it("missing prior-quarter S&M", () => {
    const r = M.cac(rows.slice(0, 4), 3);
    expect(r.value).toBeNull();
    expect(r.reason).toBe("Needs one prior quarter of S&M.");
    expect(M.cacPayback(rows.slice(0, 4), 3).reason).toBe("Needs one prior quarter of S&M.");
    expect(M.magicNumber(rows.slice(0, 4), 3).reason).toBe("Needs one prior quarter of S&M.");
  });
  it("zero new customers makes CAC n/m", () => {
    expect(M.cac(mk(13, { newCustomers: 0 }), 12).value).toBeNull();
  });
  it("net new ARR at or below zero makes burn multiple and opex per $ n/m", () => {
    const flat = mk(13, { newArr: 0, expansionArr: 0, contractionArr: 0, churnedArr: 0 });
    expect(M.burnMultiple(flat, 12).value).toBeNull();
    expect(M.opexPerNetNewArr(flat, 12).value).toBeNull();
  });
  it("zero burn shows Cash-flow positive runway", () => {
    const r = M.runway(mk(4, { endingCash: 1_000_000, financingInflows: 0 }), 3);
    expect(r.value).toBeNull();
    expect(r.display).toBe("Cash-flow positive");
  });
  it("negative gross margin makes CAC payback and LTV n/m", () => {
    const neg = mk(13, { costOfRevenueExAi: 2_000_000 });
    expect(M.cacPayback(neg, 12).value).toBeNull();
    expect(M.ltv(neg, 12).value).toBeNull();
  });
  it("zero logo churn makes LTV n/m", () => {
    expect(M.ltv(mk(13, { churnedCustomers: 0 }), 12).value).toBeNull();
  });
  it("annualizes logo churn under 12 months", () => {
    const r = M.logoChurn(mk(6, { churnedCustomers: 3, customersStart: 300 }), 5);
    expect(r.note).toBe("annualized");
    expect(r.value).toBeCloseTo((18 / 300) * 2);
  });
});
