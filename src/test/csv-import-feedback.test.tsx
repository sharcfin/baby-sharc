import { readFileSync } from "node:fs";
import path from "node:path";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { toast } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route as InputsRoute } from "@/routes/inputs";
import { AppStateProvider } from "@/state/app-state";

vi.mock("sonner", () => ({ toast: { success: vi.fn() } }));

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
});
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
}

function upload(csv: string) {
  const file = new File([csv], "company.csv", { type: "text/csv" });
  Object.defineProperty(file, "text", { value: () => Promise.resolve(csv) });
  fireEvent.change(screen.getByLabelText("CSV file"), { target: { files: [file] } });
}

describe("CSV import feedback", () => {
  it("keeps the entered company name with the imported dataset and confirms success once", async () => {
    renderInputs();
    fireEvent.change(screen.getByLabelText("Company name"), {
      target: { value: "Harborline Foods" },
    });
    const csv = readFileSync(path.resolve(__dirname, "fixtures/larkspur-sample.csv"), "utf8");
    upload(csv);
    await waitFor(() => expect(toast.success).toHaveBeenCalledOnce());
    const stored = JSON.parse(localStorage.getItem("saic:data:v1") ?? "null");
    expect(stored.companyName).toBe("Harborline Foods");
    expect(stored.rows).toHaveLength(13);
  });

  it("does not confirm success or replace company inputs for a rejected CSV", async () => {
    renderInputs();
    fireEvent.change(screen.getByLabelText("Company name"), {
      target: { value: "Harborline Foods" },
    });
    const before = localStorage.getItem("saic:data:v1");
    upload("month\n2026-01\n");
    await screen.findByRole("alert");
    expect(toast.success).not.toHaveBeenCalled();
    expect(localStorage.getItem("saic:data:v1")).toBe(before);
  });
});