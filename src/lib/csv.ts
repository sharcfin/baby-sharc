import { FIELDS } from "./fields";
import type { MonthInput } from "./types";
import { classTotal, functionTotal } from "./validation";

export function toCsv(rows: MonthInput[]): string {
  const header = ["month", ...FIELDS.map((f) => f.csv)].join(",");
  const lines = rows.map((r) => [r.month, ...FIELDS.map((f) => String(r[f.key]))].join(","));
  return [header, ...lines].join("\n") + "\n";
}

export type ParseResult =
  | { ok: true; rows: MonthInput[]; notes: string[]; totalMismatches: number }
  | { ok: false; error: string };

/** Columns an import cannot do without: missing or blank values here would produce wrong numbers. */
export const REQUIRED_COLUMNS = [
  "month",
  "beginning_arr",
  "new_arr",
  "expansion_arr",
  "contraction_arr",
  "churned_arr",
  "customers_start",
  "new_customers",
  "churned_customers",
  "revenue",
  "ending_cash",
] as const;
const REQUIRED = new Set<string>(REQUIRED_COLUMNS);

/** Month cells that mark a summary row rather than a month. */
const TOTAL_ROW = /^(grand\s*)?(sub)?totals?$|^(ytd|sum|t12m|ttm)$/i;
/** Optional total columns, checked against the computed totals within 1%. */
const TOTAL_COLS: { csv: string; label: string; calc: (r: MonthInput) => number }[] = [
  { csv: "total_spend_by_function", label: "total spend by function", calc: functionTotal },
  { csv: "total_spend_by_class", label: "total spend by resource class", calc: classTotal },
  { csv: "total_spend", label: "total spend", calc: functionTotal },
  {
    csv: "ending_arr",
    label: "ending ARR",
    calc: (r) => r.beginningArr + r.newArr + r.expansionArr - r.contractionArr - r.churnedArr,
  },
];

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const FULL_MONTHS = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

/** Trim, lowercase, spaces and hyphens to underscores. */
export function normalizeHeader(h: string): string {
  return h
    .replace(/^\uFEFF/, "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
}

/** Splits one line on the delimiter, honoring double-quoted fields and "" escapes. */
export function splitRow(line: string, delim: string): string[] {
  const out: string[] = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) {
      out.push(cur.trim());
      cur = "";
    } else cur += ch;
  }
  out.push(cur.trim());
  return out;
}

/** Parses a number as typed in common exports: $, thousands separators, spaces, (n) negatives. */
export function parseNumber(raw: string): number {
  let s = raw.replace(/[$,_\s]/g, "");
  let neg = false;
  const paren = /^\((.*)\)$/.exec(s);
  if (paren) {
    neg = true;
    s = paren[1] ?? "";
  }
  if (!/^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(s)) return NaN;
  const n = Number(s);
  return neg ? -n : n;
}

/** Returns YYYY-MM for YYYY-MM, YYYY-MM-DD, Jan 2026, January 2026 or 1/2026; null otherwise. */
export function parseMonth(raw: string): string | null {
  const s = raw.trim();
  const fmt = (y: number, m: number) =>
    m >= 1 && m <= 12 ? `${y}-${String(m).padStart(2, "0")}` : null;
  let m = /^(\d{4})-(\d{2})(-\d{2})?$/.exec(s);
  if (m) return fmt(Number(m[1]), Number(m[2]));
  m = /^(\d{1,2})\/(\d{4})$/.exec(s);
  if (m) return fmt(Number(m[2]), Number(m[1]));
  m = /^([A-Za-z]+)\.?\s+(\d{4})$/.exec(s);
  if (m) {
    const name = (m[1] ?? "").toLowerCase();
    const idx = name.length === 3 ? MONTHS.indexOf(name) : FULL_MONTHS.indexOf(name);
    return idx >= 0 ? fmt(Number(m[2]), idx + 1) : null;
  }
  return null;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/**
 * Parses a CSV using the sample's column names. Rejects any file that would produce wrong numbers:
 * missing required columns, duplicate months, blank or invalid required cells. Blank or missing
 * optional values default to 0 and are reported in the notes.
 */
export function parseCsv(text: string): ParseResult {
  const lines = text
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  const headerLine = lines[0];
  if (!headerLine) return { ok: false, error: "The file is empty." };
  const delim = !headerLine.includes(",") && headerLine.includes(";") ? ";" : ",";
  const header = splitRow(headerLine, delim).map(normalizeHeader);
  const missingRequired = REQUIRED_COLUMNS.filter((c) => !header.includes(c));
  if (missingRequired.length > 0) {
    return {
      ok: false,
      error: `Missing required ${missingRequired.length === 1 ? "column" : "columns"}: ${missingRequired.join(", ")}. Add ${missingRequired.length === 1 ? "it" : "them"} and import again.`,
    };
  }
  const monthIdx = header.indexOf("month");
  const rows: MonthInput[] = [];
  const notes: string[] = [];
  const known = new Set(["month", ...FIELDS.map((f) => f.csv), ...TOTAL_COLS.map((t) => t.csv)]);
  const unknown = header.filter((h) => h !== "" && !known.has(h));
  if (unknown.length > 0)
    notes.push(`Ignored ${plural(unknown.length, "unrecognized column")}: ${unknown.join(", ")}.`);
  const missing = FIELDS.filter((f) => !header.includes(f.csv)).map((f) => f.csv);
  if (missing.length > 0)
    notes.push(
      `Missing ${plural(missing.length, "optional column")}, set to 0: ${missing.join(", ")}.`,
    );
  const mismatches = new Map<string, string[]>();
  const blanks = new Map<string, string[]>();
  const seen = new Map<string, number>();
  let skipped = 0;
  for (let li = 1; li < lines.length; li++) {
    const rowNo = li + 1;
    const cells = splitRow(lines[li] ?? "", delim);
    const rawMonth = cells[monthIdx] ?? "";
    if (TOTAL_ROW.test(rawMonth)) {
      skipped++;
      continue;
    }
    if (rawMonth === "")
      return { ok: false, error: `Row ${rowNo}, column month: blank. Every row needs a month.` };
    const month = parseMonth(rawMonth);
    if (!month)
      return {
        ok: false,
        error: `Row ${rowNo}, column month: "${rawMonth}" is not a month. Use YYYY-MM, YYYY-MM-DD, Jan 2026, January 2026 or 1/2026.`,
      };
    if (seen.has(month))
      return {
        ok: false,
        error: `Month ${month} appears more than once. Each month can appear only once.`,
      };
    seen.set(month, rowNo);
    const r = { month } as MonthInput;
    for (const f of FIELDS) {
      const idx = header.indexOf(f.csv);
      if (idx < 0) {
        r[f.key] = 0;
        continue;
      }
      const raw = cells[idx] ?? "";
      if (raw === "") {
        if (REQUIRED.has(f.csv))
          return {
            ok: false,
            error: `Row ${rowNo}, column ${f.csv}: blank. This column is required for ${month}.`,
          };
        blanks.set(f.csv, [...(blanks.get(f.csv) ?? []), month]);
        r[f.key] = 0;
        continue;
      }
      const n = parseNumber(raw);
      if (!Number.isFinite(n))
        return { ok: false, error: `Row ${rowNo}, column ${f.csv}: "${raw}" is not a number.` };
      r[f.key] = n;
    }
    for (const t of TOTAL_COLS) {
      const idx = header.indexOf(t.csv);
      const raw = idx >= 0 ? (cells[idx] ?? "") : "";
      if (raw === "") continue;
      const given = parseNumber(raw);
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
  if (skipped > 0)
    notes.push(
      `Skipped ${plural(skipped, "total or subtotal row")}. Totals are calculated from the monthly rows.`,
    );
  for (const [col, months] of blanks) {
    notes.push(`${plural(months.length, "blank cell")} set to 0: ${col} in ${months.join(", ")}.`);
  }
  for (const [label, months] of mismatches) {
    notes.push(
      `Your ${label} differs from the sum of its parts by more than 1% in ${months.join(", ")}. The calculator uses the sum of the parts.`,
    );
  }
  const totalMismatches = [...mismatches.values()].reduce((n, m) => n + m.length, 0);
  return { ok: true, rows, notes, totalMismatches };
}
