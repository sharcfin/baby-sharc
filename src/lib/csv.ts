import { FIELDS } from "./fields";
import type { MonthInput } from "./types";
import { classTotal, functionTotal } from "./validation";

export function toCsv(rows: MonthInput[]): string {
  const header = ["month", ...FIELDS.map((f) => f.csv)].join(",");
  const lines = rows.map((r) => [r.month, ...FIELDS.map((f) => String(r[f.key]))].join(","));
  return [header, ...lines].join("\n") + "\n";
}

export type ParseResult = { ok: true; rows: MonthInput[]; notes: string[]; totalMismatches: number } | { ok: false; error: string };

/** Month cells that mark a summary row rather than a month. */
const TOTAL_ROW = /^(grand\s*)?(sub)?totals?$|^(ytd|sum|t12m|ttm)$/i;
/** Optional total columns, checked against the computed totals within 1%. */
const TOTAL_COLS: { csv: string; label: string; calc: (r: MonthInput) => number }[] = [
  { csv: "total_spend_by_function", label: "total spend by function", calc: functionTotal },
  { csv: "total_spend_by_class", label: "total spend by resource class", calc: classTotal },
  { csv: "total_spend", label: "total spend", calc: functionTotal },
  { csv: "ending_arr", label: "ending ARR", calc: (r) => r.beginningArr + r.newArr + r.expansionArr - r.contractionArr - r.churnedArr },
];

/** Parses a CSV using the sample's column names. Missing numeric columns default to 0. */
export function parseCsv(text: string): ParseResult {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);
  const headerLine = lines[0];
  if (!headerLine) return { ok: false, error: "The file is empty." };
  const header = headerLine.split(",").map((h) => h.trim().toLowerCase());
  const monthIdx = header.indexOf("month");
  if (monthIdx < 0) return { ok: false, error: 'Missing a "month" column.' };
  const rows: MonthInput[] = [];
  const notes: string[] = [];
  const known = new Set(["month", ...FIELDS.map((f) => f.csv), ...TOTAL_COLS.map((t) => t.csv)]);
  const unknown = header.filter((h) => h !== "" && !known.has(h));
  if (unknown.length > 0) notes.push(`Ignored ${unknown.length} unrecognized column${unknown.length === 1 ? "" : "s"}: ${unknown.join(", ")}.`);
  const missing = FIELDS.filter((f) => !header.includes(f.csv)).map((f) => f.csv);
  if (missing.length > 0) notes.push(`Missing ${missing.length} column${missing.length === 1 ? "" : "s"}, set to 0: ${missing.join(", ")}.`);
  const mismatches = new Map<string, string[]>();
  let skipped = 0;
  for (let li = 1; li < lines.length; li++) {
    const cells = (lines[li] ?? "").split(",").map((c) => c.trim());
    const month = cells[monthIdx] ?? "";
    if (TOTAL_ROW.test(month)) { skipped++; continue; }
    if (!/^\d{4}-\d{2}$/.test(month)) return { ok: false, error: `Row ${li + 1}: month "${month}" is not YYYY-MM.` };
    const r = { month } as MonthInput;
    for (const f of FIELDS) {
      const idx = header.indexOf(f.csv);
      const raw = idx >= 0 ? (cells[idx] ?? "") : "";
      const n = raw === "" ? 0 : Number(raw.replace(/[$_]/g, ""));
      if (!Number.isFinite(n)) return { ok: false, error: `Row ${li + 1}: ${f.csv} "${raw}" is not a number.` };
      r[f.key] = n;
    }
    for (const t of TOTAL_COLS) {
      const idx = header.indexOf(t.csv);
      const raw = idx >= 0 ? (cells[idx] ?? "") : "";
      if (raw === "") continue;
      const given = Number(raw.replace(/[$_]/g, ""));
      const calc = t.calc(r);
      const base = Math.max(Math.abs(given), Math.abs(calc));
      if (Number.isFinite(given) && base > 0 && Math.abs(given - calc) / base > 0.01) {
        mismatches.set(t.label, [...(mismatches.get(t.label) ?? []), month]);
      }
    }
    rows.push(r);
  }
  if (rows.length === 0) return { ok: false, error: "No data rows found." };
  rows.sort((a, b) => a.month.localeCompare(b.month));
  if (skipped > 0) notes.push(`Skipped ${skipped} total or subtotal row${skipped === 1 ? "" : "s"}. Totals are calculated from the monthly rows.`);
  for (const [label, months] of mismatches) {
    notes.push(`Your ${label} differs from the sum of its parts by more than 1% in ${months.join(", ")}. The calculator uses the sum of the parts.`);
  }
  const totalMismatches = [...mismatches.values()].reduce((n, m) => n + m.length, 0);
  return { ok: true, rows, notes, totalMismatches };
}
