import { useMemo, useState } from "react";
import { CheckCircle2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { normalizeHeader, parseCsv, REQUIRED_COLUMNS } from "@/lib/csv";
import { csvGrid, gridCsv } from "@/lib/csv-repair";

export function CsvRepair({
  text,
  filename,
  onApply,
  onCancel,
}: {
  text: string;
  filename: string;
  onApply: (text: string) => void;
  onCancel: () => void;
}) {
  const [grid, setGrid] = useState(() => csvGrid(text));
  const csv = useMemo(() => gridCsv(grid), [grid]);
  const result = useMemo(() => parseCsv(csv), [csv]);
  const header = grid[0] ?? [];
  const width = Math.max(header.length, ...grid.map((row) => row.length));
  const missing = REQUIRED_COLUMNS.filter((name) => !header.map(normalizeHeader).includes(name));
  const error = result.ok ? "" : result.error;
  const location = /Row (\d+), column ([^:]+):/.exec(error);
  const errorRow = location ? Number(location[1]) - 1 : -1;
  const errorColumn = location?.[2];

  const edit = (rowIndex: number, columnIndex: number, value: string) => {
    setGrid((current) =>
      current.map((row, index) =>
        index === rowIndex
          ? Array.from({ length: width }, (_, column) =>
              column === columnIndex ? value : (row[column] ?? ""),
            )
          : row,
      ),
    );
  };

  return (
    <section aria-label="Repair CSV" className="mb-6 min-w-0 border-y border-border py-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="min-w-0 break-words text-lg font-semibold">Fix CSV: {filename}</h2>
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
      {result.ok ? (
        <p role="status" className="my-3 flex items-start gap-2 text-sm">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
          Ready to import. {result.rows.length} months passed the import checks.
        </p>
      ) : (
        <div role="alert" className="my-3 border-l-2 border-pos-bottom pl-3 text-sm">
          <p className="font-medium">{error.replace(/Add (it|them) and import again\./, "")}</p>
          <p className="mt-1 text-muted-foreground">
            {missing.length > 0
              ? "Required columns are needed to calculate your metrics. Rename a matching header or add the missing columns and fill their values."
              : error.includes("appears more than once")
                ? "Duplicate months would count the same period twice. Correct the month or remove the duplicate row."
                : error.includes("No data rows") || error.includes("empty")
                  ? "Add a row with a month and the required figures."
                  : "Correct the flagged cell using the value from your records. No company data changes until you import."}
          </p>
        </div>
      )}
      <div className="mb-3 flex flex-wrap gap-2">
        {missing.length > 0 ? (
          <Button
            variant="outline"
            onClick={() =>
              setGrid((current) =>
                current.map((row, index) => [
                  ...Array.from({ length: width }, (_, column) => row[column] ?? ""),
                  ...missing.map((name) => (index === 0 ? name : "")),
                ]),
              )
            }
          >
            <Plus className="h-4 w-4" /> Add missing columns
          </Button>
        ) : null}
        <Button
          variant="outline"
          onClick={() =>
            setGrid((current) => [...current, Array.from({ length: width }, () => "")])
          }
        >
          <Plus className="h-4 w-4" /> Add row
        </Button>
      </div>
      <div className="max-h-96 overflow-auto rounded-md border border-border">
        <table className="w-full text-sm">
          <thead className="sticky top-0 z-10 bg-surface">
            <tr>
              <th scope="col" className="px-3 py-2">
                Row
              </th>
              {Array.from({ length: width }, (_, column) => (
                <th key={column} scope="col" className="p-1">
                  <input
                    aria-label={`Header ${column + 1}`}
                    value={header[column] ?? ""}
                    className="h-9 w-44 rounded border border-border bg-background px-2 font-medium"
                    onChange={(event) => edit(0, column, event.target.value)}
                  />
                </th>
              ))}
              <th scope="col">
                <span className="sr-only">Remove row</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {grid.slice(1).map((row, index) => (
              <tr key={index} className="border-t border-border">
                <th scope="row" className="px-3 py-2 font-normal tabular">
                  {index + 2}
                </th>
                {Array.from({ length: width }, (_, column) => {
                  const invalid =
                    errorRow === index + 1 && normalizeHeader(header[column] ?? "") === errorColumn;
                  return (
                    <td key={column} className="p-1">
                      <input
                        aria-label={`Row ${index + 2}, ${header[column] || `column ${column + 1}`}`}
                        aria-invalid={invalid}
                        value={row[column] ?? ""}
                        className={`h-9 w-44 rounded border bg-background px-2 tabular ${invalid ? "border-pos-bottom" : "border-border"}`}
                        onChange={(event) => edit(index + 1, column, event.target.value)}
                      />
                    </td>
                  );
                })}
                <td className="p-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove row ${index + 2}`}
                    title={`Remove row ${index + 2}`}
                    onClick={() =>
                      setGrid((current) => current.filter((_, rowIndex) => rowIndex !== index + 1))
                    }
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex justify-end">
        <Button disabled={!result.ok} onClick={() => onApply(csv)}>
          Import corrected CSV
        </Button>
      </div>
    </section>
  );
}
