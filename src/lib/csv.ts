import { FIELDS } from "./fields";
import type { MonthInput } from "./types";

export function toCsv(rows: MonthInput[]): string {
  const header = ["month", ...FIELDS.map((f) => f.csv)].join(",");
  const lines = rows.map((r) => [r.month, ...FIELDS.map((f) => String(r[f.key]))].join(","));
  return [header, ...lines].join("\n") + "\n";
}

export type ParseResult = { ok: true; rows: MonthInput[] } | { ok: false; error: string };

/** Parses a CSV using the sample's column names. Missing numeric columns default to 0. */
export function parseCsv(text: string): ParseResult {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);
  const headerLine = lines[0];
  if (!headerLine) return { ok: false, error: "The file is empty." };
  const header = headerLine.split(",").map((h) => h.trim().toLowerCase());
  const monthIdx = header.indexOf("month");
  if (monthIdx < 0) return { ok: false, error: 'Missing a "month" column.' };
  const rows: MonthInput[] = [];
  for (let li = 1; li < lines.length; li++) {
    const cells = (lines[li] ?? "").split(",").map((c) => c.trim());
    const month = cells[monthIdx] ?? "";
    if (!/^\d{4}-\d{2}$/.test(month)) return { ok: false, error: `Row ${li + 1}: month "${month}" is not YYYY-MM.` };
    const r = { month } as MonthInput;
    for (const f of FIELDS) {
      const idx = header.indexOf(f.csv);
      const raw = idx >= 0 ? (cells[idx] ?? "") : "";
      const n = raw === "" ? 0 : Number(raw.replace(/[$_]/g, ""));
      if (!Number.isFinite(n)) return { ok: false, error: `Row ${li + 1}: ${f.csv} "${raw}" is not a number.` };
      r[f.key] = n;
    }
    rows.push(r);
  }
  if (rows.length === 0) return { ok: false, error: "No data rows found." };
  rows.sort((a, b) => a.month.localeCompare(b.month));
  return { ok: true, rows };
}
