import { cleanup, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import sample from "@/data/larkspur.json";
import { MetricTile } from "@/components/calc/MetricTile";
import { TooltipProvider } from "@/components/ui/tooltip";
import { buildReport } from "@/lib/report";
import type { Dataset } from "@/lib/types";

const ds = sample as Dataset;

afterEach(cleanup);

/** Benchmarks show with attribution when on, and only the pending line when hidden. */
describe("benchmark display", () => {
  const report = buildReport(ds, ds.rows.length - 1, "5to20", false);

  it("shows only the pending line on a benchmarked tile, with no link", () => {
    const { container } = render(
      <TooltipProvider>
        <MetricTile tile={report.tiles.nrr} id="nrr" />
      </TooltipProvider>,
    );
    expect(screen.getByText("Peer benchmarks coming soon.")).toBeTruthy();
    expect(container.querySelector("a")).toBeNull();
  });

  it("names the licensed source in the glossary", () => {
    const doc = readFileSync(path.resolve(__dirname, "../../docs/glossary.md"), "utf8");
    expect(doc).toContain(
      "Benchmarkit 2026 B2B SaaS & AI-Native Metrics, republished with written permission.",
    );
  });

  it("shows the band and source link when benchmarks are on", () => {
    const on = buildReport(ds, ds.rows.length - 1, "5to20", true);
    const { container } = render(
      <TooltipProvider>
        <MetricTile tile={on.tiles.nrr} id="nrr" />
      </TooltipProvider>,
    );
    expect(screen.getByText("Benchmarkit 2026")).toBeTruthy();
    expect(container.querySelector("a[href*='benchmarkit']")).not.toBeNull();
  });

  it("keeps the pending line in the board summary disclaimer", () => {
    const doc = readFileSync(path.resolve(__dirname, "fixtures/larkspur-board-summary.md"), "utf8");
    expect(doc).toContain("Peer benchmarks pending.");
    expect(doc).not.toMatch(/benchmarkit/i);
  });
});
