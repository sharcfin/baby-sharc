import { REQUIRED_COLUMNS, splitRow } from "./csv";

/** Uses the importer's line and delimiter conventions, keeping cell text editable. */
export function csvGrid(text: string): string[][] {
  const lines = text
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const first = lines[0];
  if (!first) return [[...REQUIRED_COLUMNS], REQUIRED_COLUMNS.map(() => "")];
  const delimiter = !first.includes(",") && first.includes(";") ? ";" : ",";
  return lines.map((line) => splitRow(line, delimiter));
}

export function gridCsv(grid: string[][]): string {
  return grid
    .map((row) =>
      row.map((cell) => (/[",\r\n]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell)).join(","),
    )
    .join("\n");
}
