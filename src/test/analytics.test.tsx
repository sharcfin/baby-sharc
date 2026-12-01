import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Route as InputsRoute } from "@/routes/inputs";
import { Route as SummaryRoute } from "@/routes/board-summary";
import { AppStateProvider } from "@/state/app-state";

const track = vi.fn(() => null);
const writeText = vi.fn();

beforeEach(() => {
  localStorage.clear();
  track.mockClear();
  writeText.mockReset();
  window.__lovableEvents = { track };
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
});

afterEach(() => {
  cleanup();
  delete window.__lovableEvents;
});

describe("Calculator analytics privacy", () => {
  it("tracks input edits without including the financial value or company name", () => {
    const Inputs = InputsRoute.options.component;
    if (!Inputs) throw new Error("Inputs route has no component");
    render(<AppStateProvider><Inputs /></AppStateProvider>);
    const cell = screen.getAllByRole("spinbutton")[0];
    if (!cell) throw new Error("Inputs has no numeric cells");
    fireEvent.change(cell, { target: { value: "1234567" } });
    expect(track.mock.calls).toEqual([["project.calculator_interaction", {
      action: "input_changed", own_data: true,
    }]]);
    expect(localStorage.getItem("saic:data:v1")).toContain("1234567");
  });

  it("tracks a completed sample summary copy without sending summary text", async () => {
    writeText.mockResolvedValue(undefined);
    const Summary = SummaryRoute.options.component;
    if (!Summary) throw new Error("Summary route has no component");
    render(<AppStateProvider><Summary /></AppStateProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Copy", exact: true }));
    await waitFor(() => expect(track.mock.calls).toEqual([["project.calculator_interaction", {
      action: "summary_copied", own_data: false,
    }]]));
    expect(writeText).toHaveBeenCalledOnce();
  });

  it("does not count failed clipboard writes as completed summaries", async () => {
    writeText.mockRejectedValue(new Error("Clipboard denied"));
    const Summary = SummaryRoute.options.component;
    if (!Summary) throw new Error("Summary route has no component");
    render(<AppStateProvider><Summary /></AppStateProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Copy", exact: true }));
    await waitFor(() => expect(writeText).toHaveBeenCalledOnce());
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(track).not.toHaveBeenCalled();
  });
});