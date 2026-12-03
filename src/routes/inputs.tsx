import { track } from "@/lib/analytics";
import { SampleSwitcher } from "@/components/calc/SampleSwitcher";
import { CsvRepair } from "@/components/calc/CsvRepair";
import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { PageHeader } from "@/components/calc/AppShell";
import { ConfiguredSharcPrompt } from "@/components/calc/ContactPositioning";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Info } from "lucide-react";
import { toast } from "sonner";
import { parseCsv, toCsv } from "@/lib/csv";
import { FIELDS } from "@/lib/fields";
import { addMonths, fmtMonthLabel } from "@/lib/format";
import { pageHead } from "@/lib/head";
import {
  dismissSharcPrompt,
  isSharcPromptDismissed,
  CONTACT_LEAD_CAPTURE_READY,
} from "@/lib/positioning";
import type { MonthInput, NumericField } from "@/lib/types";
import { classTotal, functionTotal, summarizeWarnings } from "@/lib/validation";
import { useAppState } from "@/state/app-state";

export const Route = createFileRoute("/inputs")({
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "Inputs",
      "Edit the monthly input grid, import or export CSV, and check that ARR and spend reconcile.",
      "/inputs",
    ),
  component: Inputs,
});

const btn =
  "inline-flex items-center justify-center rounded-md border border-border px-3 py-1.5 text-sm hover:bg-surface";
const btnPrimary =
  "inline-flex items-center justify-center rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90";

const CHECK_LABEL = {
  arr: "ARR check",
  spend: "Spend check",
  customers: "Customer check",
  data: "Data check",
} as const;

function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function NumberCell({
  value,
  label,
  onChange,
  onCommit,
}: {
  value: number;
  label: string;
  onChange: (n: number) => void;
  onCommit: () => void;
}) {
  const atFocus = useRef<number | null>(null);
  return (
    <input
      type="number"
      inputMode="decimal"
      aria-label={label}
      className="tabular h-8 w-28 rounded border border-transparent bg-transparent px-2 text-right text-sm hover:border-border focus:border-primary"
      value={Number.isFinite(value) ? value : 0}
      onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))}
      onFocus={() => {
        atFocus.current = value;
      }}
      onBlur={(e) => {
        const now = e.target.value === "" ? 0 : Number(e.target.value);
        if (atFocus.current !== null && atFocus.current !== now) onCommit();
        atFocus.current = null;
      }}
    />
  );
}

function Inputs() {
  const {
    dataset,
    isSample,
    updateRows,
    setUserData,
    setCompanyName,
    resetToSample,
    report,
    hasShownSharcPrompt,
    markSharcPromptShown,
  } = useAppState();
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [rejectedCsv, setRejectedCsv] = useState<{ text: string; filename: string } | null>(null);
  const [notes, setNotes] = useState<string[]>([]);
  const [importMismatches, setImportMismatches] = useState(0);
  const [importPromptVisible, setImportPromptVisible] = useState(false);
  const [mobileIdx, setMobileIdx] = useState(dataset.rows.length - 1);
  const rows = dataset.rows;
  const warnings = report.warnings;
  const summary = summarizeWarnings(warnings, importMismatches);
  const issueCount = summary.reduce((n, l) => n + l.count, 0);

  const setCell = (i: number, key: NumericField, n: number) => {
    const row = rows[i];
    if (!row || row[key] === n) return;
    updateRows((rs) => rs.map((r, j) => (j === i ? { ...r, [key]: n } : r)));
  };
  /** Sent once per edited cell, when it loses focus with a changed value. */
  const trackEdit = () =>
    track("project.calculator_interaction", {
      action: "input_changed",
      own_data: true,
    });

  const importText = (text: string, filename: string) => {
    const res = parseCsv(text);
    if (!res.ok) {
      setError(res.error);
      setRejectedCsv({ text, filename });
      setNotes([]);
      setImportMismatches(0);
      return;
    }
    setError(null);
    setRejectedCsv(null);
    setNotes(res.notes);
    setImportMismatches(res.totalMismatches);
    const companyName = isSample ? "Your company" : dataset.companyName;
    setUserData({ companyName, rows: res.rows });
    toast.success(`CSV imported successfully for ${companyName}.`, {
      description: `${res.rows.length} month${res.rows.length === 1 ? "" : "s"} loaded.`,
      duration: 4000,
    });
    track("project.calculator_interaction", {
      action: "csv_imported",
      own_data: true,
    });
    if (
      CONTACT_LEAD_CAPTURE_READY &&
      !hasShownSharcPrompt("post_import") &&
      !isSharcPromptDismissed("post_import", window.localStorage)
    ) {
      markSharcPromptShown("post_import");
      setImportPromptVisible(true);
    }
  };
  const onImport = async (file: File) => {
    try {
      importText(await file.text(), file.name);
    } catch {
      setRejectedCsv(null);
      setError("The file could not be read. Choose the CSV again.");
    }
  };
  const addMonth = () => {
    const lastRow = rows[rows.length - 1];
    if (!lastRow) return;
    const next = addMonths(lastRow.month, 1);
    if (rows.some((r) => r.month === next)) {
      setError(`Month ${next} already exists. Each month can appear only once.`);
      return;
    }
    setError(null);
    updateRows((rs) => {
      const last = rs[rs.length - 1];
      if (!last) return rs;
      const blank = { ...last, month: addMonths(last.month, 1) } as MonthInput;
      return [...rs, blank];
    });
    track("project.calculator_interaction", {
      action: "month_added",
      own_data: true,
    });
  };
  const removeLast = () => {
    if (rows.length <= 1) return;
    updateRows((rs) => rs.slice(0, -1));
    track("project.calculator_interaction", {
      action: "month_removed",
      own_data: true,
    });
  };
  const mRow = rows[Math.min(mobileIdx, rows.length - 1)];
  const mi = Math.min(mobileIdx, rows.length - 1);

  return (
    <>
      <PageHeader
        title="Inputs"
        intro="Monthly, in USD. Enter 13 months so the first quarter has prior-period S&M. Losses are positive numbers. Everything stays in this browser."
      />
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <label className="flex min-w-0 w-full flex-col gap-1 text-sm sm:w-auto">
          <span className="text-muted-foreground">Company name</span>
          <input
            className="h-9 min-w-0 w-full rounded-md border border-border bg-background px-3 sm:w-56"
            value={dataset.companyName}
            onChange={(e) => setCompanyName(e.target.value)}
          />
        </label>
        <Button type="button" className={btnPrimary} onClick={() => fileRef.current?.click()}>
          Import CSV
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          aria-label="CSV file"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void onImport(f);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          className={btn}
          onClick={() => {
            download(
              `${dataset.companyName.replace(/\W+/g, "-").toLowerCase() || "inputs"}.csv`,
              toCsv(rows),
              "text/csv",
            );
            track("project.calculator_interaction", {
              action: "csv_exported",
              own_data: !isSample,
            });
          }}
        >
          Export CSV
        </button>
        <a className={btn} href="/larkspur-sample.csv" download>
          Sample CSV
        </a>
        <button
          type="button"
          className={btn}
          onClick={() => {
            resetToSample();
            track("project.calculator_interaction", {
              action: "sample_reset",
              own_data: false,
            });
          }}
          disabled={isSample}
        >
          Reset to sample
        </button>
      </div>
      {rejectedCsv ? (
        <CsvRepair
          key={rejectedCsv.text + rejectedCsv.filename}
          text={rejectedCsv.text}
          filename={rejectedCsv.filename}
          onApply={(text) => importText(text, rejectedCsv.filename)}
          onCancel={() => {
            setRejectedCsv(null);
            setError(null);
          }}
        />
      ) : null}
      {importPromptVisible ? (
        <ConfiguredSharcPrompt
          kind="post_import"
          onDismiss={() => {
            dismissSharcPrompt("post_import", window.localStorage);
            setImportPromptVisible(false);
          }}
        />
      ) : null}
      {isSample ? (
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
          <SampleSwitcher />
          <p className="text-sm text-muted-foreground">
            You are viewing the {dataset.companyName} sample. Editing any cell copies it into your
            own data.
          </p>
        </div>
      ) : null}
      {notes.length > 0 ? (
        <section
          aria-label="Import notes"
          className="mb-4 rounded-md border border-border p-3 text-sm"
        >
          <h2 className="font-semibold">Import notes</h2>
          <ul className="mt-1 list-disc space-y-1 pl-4">
            {notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </section>
      ) : null}
      {error && !rejectedCsv ? (
        <p
          role="alert"
          className="mb-4 rounded-md border border-pos-bottom bg-pos-bottom/10 p-3 text-sm"
        >
          {error}
        </p>
      ) : null}

      <section
        aria-label="Reconciliation checks"
        className="mb-6 rounded-lg border border-border bg-surface p-4"
      >
        <h2 className="text-[13px] font-medium uppercase tracking-[0.02em] text-muted-foreground">
          Reconciliation checks
        </h2>
        {summary.length > 0 ? (
          <div
            role="alert"
            className="mt-2 rounded-md border border-pos-bottom bg-pos-bottom/10 p-3 text-sm"
          >
            <p className="font-semibold">
              {issueCount} issue{issueCount === 1 ? "" : "s"} to fix before trusting these metrics
            </p>
            <ul className="mt-1 list-disc space-y-1 pl-4">
              {summary.map((l) => (
                <li key={l.category}>{l.text}</li>
              ))}
            </ul>
          </div>
        ) : null}
        {warnings.length === 0 && importMismatches === 0 ? (
          <p className="mt-2 text-sm">
            ARR bridge, customer counts and both spend views reconcile every month, with no gaps or
            invalid values.
          </p>
        ) : warnings.length === 0 ? null : (
          <ul className="mt-2 space-y-1 text-sm">
            {warnings.map((w, i) => (
              <li key={i}>
                <span className="font-semibold">
                  {fmtMonthLabel(w.month)} · {CHECK_LABEL[w.kind]}:
                </span>{" "}
                {w.message}
                {w.kind === "arr" && w.category === "totals" ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="ARR carried-forward rule"
                        className="ml-1 inline-flex h-5 w-5 p-0 align-middle text-muted-foreground"
                      >
                        <Info className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      Metrics use ARR carried forward from your first month.
                    </TooltipContent>
                  </Tooltip>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Desktop and tablet grid */}
      <div className="hidden overflow-x-auto rounded-lg border border-border md:block">
        <table className="min-w-full text-sm">
          <thead className="bg-surface">
            <tr>
              <th
                scope="col"
                className="sticky left-0 z-10 bg-surface px-3 py-2 text-left font-medium"
              >
                Field
              </th>
              {rows.map((r) => (
                <th key={r.month} scope="col" className="px-2 py-2 text-right font-medium tabular">
                  {fmtMonthLabel(r.month)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {FIELDS.map((f) => (
              <tr key={f.key} className="border-t border-border">
                <th
                  scope="row"
                  className="sticky left-0 z-10 bg-background px-3 py-1 text-left font-normal whitespace-nowrap"
                >
                  {f.label}
                  {f.unit === "$" ? " ($)" : ""}
                </th>
                {rows.map((r, i) => (
                  <td key={r.month} className="px-1 py-0.5">
                    <NumberCell
                      value={r[f.key]}
                      label={`${f.label}, ${fmtMonthLabel(r.month)}`}
                      onChange={(n) => setCell(i, f.key, n)}
                      onCommit={trackEdit}
                    />
                  </td>
                ))}
              </tr>
            ))}
            <tr className="border-t-2 border-border bg-surface">
              <th scope="row" className="sticky left-0 bg-surface px-3 py-2 text-left font-medium">
                Total spend by function
              </th>
              {rows.map((r) => (
                <td key={r.month} className="px-3 py-2 text-right tabular">
                  {Math.round(functionTotal(r)).toLocaleString("en-US")}
                </td>
              ))}
            </tr>
            <tr className="bg-surface">
              <th scope="row" className="sticky left-0 bg-surface px-3 py-2 text-left font-medium">
                Total spend by resource class
              </th>
              {rows.map((r) => (
                <td key={r.month} className="px-3 py-2 text-right tabular">
                  {Math.round(classTotal(r)).toLocaleString("en-US")}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <div className="mt-3 hidden gap-2 md:flex">
        <button type="button" className={btn} onClick={addMonth}>
          Add month
        </button>
        <button type="button" className={btn} onClick={removeLast} disabled={rows.length <= 1}>
          Remove last month
        </button>
      </div>

      {/* Phone: one card per month */}
      <div className="md:hidden">
        <label className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Month</span>
          <select
            className="h-9 rounded-md border border-border bg-background px-2"
            value={mi}
            onChange={(e) => setMobileIdx(Number(e.target.value))}
          >
            {rows.map((r, i) => (
              <option key={r.month} value={i}>
                {fmtMonthLabel(r.month)}
              </option>
            ))}
          </select>
        </label>
        {mRow ? (
          <div className="mt-3 rounded-lg border border-border bg-surface p-4">
            <dl className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1">
              {FIELDS.map((f) => (
                <div key={f.key} className="contents">
                  <dt className="min-w-0 text-sm">{f.label}</dt>
                  <dd>
                    <NumberCell
                      value={mRow[f.key]}
                      label={`${f.label}, ${fmtMonthLabel(mRow.month)}`}
                      onChange={(n) => setCell(mi, f.key, n)}
                      onCommit={trackEdit}
                    />
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-xs text-muted-foreground tabular">
              Spend by function {Math.round(functionTotal(mRow)).toLocaleString("en-US")} · by class{" "}
              {Math.round(classTotal(mRow)).toLocaleString("en-US")}
            </p>
          </div>
        ) : null}
        <p className="mt-3 text-sm text-muted-foreground">
          CSV import is the fastest way to enter a full year on a phone.
        </p>
      </div>
    </>
  );
}
