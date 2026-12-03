import { readFileSync } from "node:fs";
import path from "node:path";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { TooltipProvider } from "@/components/ui/tooltip";
import { parseCsv } from "@/lib/csv";
import { csvGrid, gridCsv } from "@/lib/csv-repair";
import { Route as InputsRoute } from "@/routes/inputs";
import { AppStateProvider } from "@/state/app-state";

const originalCsv = readFileSync(path.resolve(__dirname, "fixtures/larkspur-sample.csv"), "utf8");

beforeEach(() => localStorage.clear());
afterEach(() => cleanup());

function renderInputs() {
  const Inputs = InputsRoute.options.component;
  if (!Inputs) throw new Error("Inputs route has no component");
  render(
    <TooltipProvider>
      <AppStateProvider>
        <Inputs />
      </AppStateProvider>
    </TooltipProvider>,
  );
  fireEvent.change(screen.getByLabelText("Company name"), {
    target: { value: "Harborline Foods" },
  });
}

async function upload(csv: string) {
  const file = new File([csv], "rejected.csv", { type: "text/csv" });
  Object.defineProperty(file, "text", { value: () => Promise.resolve(csv) });
  fireEvent.change(screen.getByLabelText("CSV file"), { target: { files: [file] } });
  return screen.findByRole("region", { name: "Repair CSV" });
}

describe("Local CSV repair", () => {
  it("keeps rejected edits separate until the corrected file passes validation and is imported", async () => {
    renderInputs();
    const before = localStorage.getItem("saic:data:v1");
    const editor = await upload(originalCsv.replace(",527000,", ",bad-number,"));
    const cell = within(editor).getByLabelText("Row 2, revenue");
    expect(cell).toHaveAttribute("aria-invalid", "true");
    expect(within(editor).getByRole("button", { name: "Import corrected CSV" })).toBeDisabled();
    fireEvent.change(cell, { target: { value: "600123" } });
    expect(localStorage.getItem("saic:data:v1")).toBe(before);
    fireEvent.click(within(editor).getByRole("button", { name: "Import corrected CSV" }));
    await waitFor(() => expect(screen.queryByRole("region", { name: "Repair CSV" })).toBeNull());
    const stored = JSON.parse(localStorage.getItem("saic:data:v1") ?? "null");
    expect(stored.companyName).toBe("Harborline Foods");
    expect(stored.rows[0].revenue).toBe(600123);
    expect(stored.rows).toHaveLength(13);
  });

  it("discards staged repairs on cancel without touching saved inputs", async () => {
    renderInputs();
    const before = localStorage.getItem("saic:data:v1");
    const editor = await upload(originalCsv.replace(",527000,", ",bad-number,"));
    fireEvent.change(within(editor).getByLabelText("Row 2, revenue"), {
      target: { value: "800000" },
    });
    fireEvent.click(within(editor).getByRole("button", { name: "Cancel" }));
    expect(localStorage.getItem("saic:data:v1")).toBe(before);
    expect(screen.queryByRole("region", { name: "Repair CSV" })).toBeNull();
  });

  it("requires real values in added required columns rather than defaulting them to zero", async () => {
    renderInputs();
    const grid = csvGrid(originalCsv);
    const withoutRevenue = grid.map((row) => row.filter((_, column) => column !== 9));
    const editor = await upload(gridCsv(withoutRevenue));
    fireEvent.click(within(editor).getByRole("button", { name: "Add missing columns" }));
    expect(within(editor).getByRole("button", { name: "Import corrected CSV" })).toBeDisabled();
    for (let row = 2; row <= 14; row++) {
      fireEvent.change(within(editor).getByLabelText(`Row ${row}, revenue`), {
        target: { value: String(100000 + row) },
      });
    }
    fireEvent.click(within(editor).getByRole("button", { name: "Import corrected CSV" }));
    const stored = JSON.parse(localStorage.getItem("saic:data:v1") ?? "null");
    expect(stored.rows[0].revenue).toBe(100002);
    expect(stored.rows[12].revenue).toBe(100014);
  });

  it("can remove a duplicate month without silently dropping data", async () => {
    renderInputs();
    const grid = csvGrid(originalCsv);
    const firstRow = grid[1];
    if (!firstRow) throw new Error("Missing fixture row");
    const editor = await upload(gridCsv([...grid, [...firstRow]]));
    expect(within(editor).getByRole("button", { name: "Import corrected CSV" })).toBeDisabled();
    fireEvent.click(within(editor).getByRole("button", { name: "Remove row 15" }));
    fireEvent.click(within(editor).getByRole("button", { name: "Import corrected CSV" }));
    const stored = JSON.parse(localStorage.getItem("saic:data:v1") ?? "null");
    expect(stored.rows).toHaveLength(13);
    expect(stored.rows[0].month).toBe("2025-12");
    expect(stored.rows[0].revenue).toBe(527000);
  });

  it("allows correcting a misnamed header without changing its numeric values", async () => {
    renderInputs();
    const editor = await upload(originalCsv.replace(",revenue,", ",turnover,"));
    fireEvent.change(within(editor).getByLabelText("Header 10"), { target: { value: "revenue" } });
    fireEvent.click(within(editor).getByRole("button", { name: "Import corrected CSV" }));
    const stored = JSON.parse(localStorage.getItem("saic:data:v1") ?? "null");
    expect(stored.rows[0].revenue).toBe(527000);
  });

  it("preserves quoted thousands and supported delimiters through an unedited repair draft", () => {
    for (const name of ["quoted-thousands", "semicolon", "excel-bom", "accounting-negatives"]) {
      const csv = readFileSync(path.resolve(__dirname, `fixtures/csv/${name}.csv`), "utf8");
      expect(parseCsv(gridCsv(csvGrid(csv)))).toEqual(parseCsv(csv));
    }
  });
});
