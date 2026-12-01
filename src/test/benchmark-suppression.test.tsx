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

/**
 * Peer benchmark figures are unlicensed, so every app-facing surface shows only
 * the pending line. The vendor name and its links stay out of rendered copy.
 */
describe("benchmark suppression", () => {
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

  it("keeps the vendor name out of the glossary page copy", () => {
    const doc = readFileSync(path.resolve(__dirname, "../../docs/glossary.md"), "utf8");
    expect(doc).not.toMatch(/benchmarkit/i);
    const after = doc.split("## Benchmark sources")[1] ?? "";
    const section = after.split("\n## ")[0] ?? "";
    expect(section.trim()).toBe(
      "- Peer benchmarks coming soon. Bands are built in but stay hidden until written permission to republish arrives.",
    );
  });

  it("keeps the vendor name out of the About page copy", () => {
    const src = readFileSync(path.resolve(__dirname, "../routes/about.tsx"), "utf8");
    expect(src).not.toMatch(/benchmarkit/i);
  });

  it("keeps the pending line in the board summary disclaimer", () => {
    const doc = readFileSync(path.resolve(__dirname, "fixtures/larkspur-board-summary.md"), "utf8");
    expect(doc).toContain("Peer benchmarks pending.");
    expect(doc).not.toMatch(/benchmarkit/i);
  });
});
