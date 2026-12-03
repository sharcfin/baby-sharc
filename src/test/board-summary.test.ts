import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import sample from "@/data/larkspur.json";
import { boardSummaryMarkdown, buildBoardSummary } from "@/lib/boardSummary";
import { METRICS } from "@/lib/definitions";
import { buildReport } from "@/lib/report";
import type { Dataset } from "@/lib/types";

const ds = sample as Dataset;

describe("board summary", () => {
  it("matches the approved Larkspur copy word for word", () => {
    const report = buildReport(ds, ds.rows.length - 1, "5to20", false);
    const md = boardSummaryMarkdown(buildBoardSummary(report, "December 1, 2026"), "");
    const fixture = readFileSync(
      path.resolve(__dirname, "fixtures/larkspur-board-summary.md"),
      "utf8",
    );
    expect(md).toBe(fixture);
  });
});

describe("glossary", () => {
  it("docs/glossary.md carries every formula word for word", () => {
    const doc = readFileSync(path.resolve(__dirname, "../../docs/glossary.md"), "utf8");
    for (const m of METRICS) expect(doc, m.label).toContain(m.formula);
  });
});
