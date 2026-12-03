import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import sample from "@/data/larkspur.json";
import { parseCsv } from "@/lib/csv";
import * as M from "@/lib/metrics";
import { buildReport } from "@/lib/report";
import type { MonthInput } from "@/lib/types";

const read = (name: string) =>
  parseCsv(readFileSync(path.resolve(__dirname, `fixtures/csv/${name}.csv`), "utf8"));
const larkspur = (sample as { rows: MonthInput[] }).rows;

function imported(name: string): MonthInput[] {
  const res = read(name);
  if (!res.ok) throw new Error(res.error);
  return res.rows;
}
function rejected(name: string): string {
  const res = read(name);
  if (res.ok) throw new Error(`${name} imported but should be rejected`);
  return res.error;
}

describe("BS-007 CSV import fixtures", () => {
  for (const name of [
    "title-case-headers",
    "quoted-thousands",
    "semicolon",
    "excel-bom",
    "accounting-negatives",
    "month-formats",
  ]) {
    it(`${name} imports as Larkspur with ending ARR $9,961,000`, () => {
      const rows = imported(name);
      expect(M.endingArr(rows, 12)).toBe(9_961_000);
      expect(rows).toEqual(larkspur);
    });
  }
  it("accounting negatives give FCF margin of -70.2%", () => {
    const r = buildReport(
      { companyName: "x", rows: imported("accounting-negatives") },
      12,
      "5to20",
      false,
    );
    expect(((r.tiles.fcfMargin.result.value ?? 0) * 100).toFixed(1)).toBe("-70.2");
  });
  it("month formats are stored as YYYY-MM", () => {
    expect(imported("month-formats").every((r) => /^\d{4}-\d{2}$/.test(r.month))).toBe(true);
  });
  it("rejects a missing required column and names it", () => {
    expect(rejected("missing-required-column")).toContain("revenue");
  });
  it("rejects a duplicate month and names it", () => {
    expect(rejected("duplicate-month")).toBe(
      "Month 2026-03 appears more than once. Each month can appear only once.",
    );
  });
  it("rejects a blank required cell naming row and column", () => {
    const e = rejected("blank-required-cell");
    expect(e).toContain("Row 8");
    expect(e).toContain("revenue");
  });
  it("sets a blank optional cell to 0 and reports it", () => {
    const res = read("blank-optional-cell");
    expect(res.ok && res.notes).toContain("1 blank cell set to 0: sbc in 2026-03.");
  });
  it("names the value as typed when a number is invalid", () => {
    const csv = readFileSync(
      path.resolve(__dirname, "fixtures/larkspur-sample.csv"),
      "utf8",
    ).replace(",527000,", ",52x7000,");
    const res = parseCsv(csv);
    expect(!res.ok && res.error).toBe('Row 2, column revenue: "52x7000" is not a number.');
  });
});
