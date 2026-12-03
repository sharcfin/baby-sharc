import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/calc/AppShell";
import { ArrLine, ArrWaterfall, NnaBars } from "@/components/calc/charts";
import { ChartPanel, MetricTile, TileGrid } from "@/components/calc/MetricTile";
import { fmtMoney, fmtMonthLabel } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { arrBridge, endingArr, t12mWindow } from "@/lib/metrics";
import { useAppState } from "@/state/app-state";

export const Route = createFileRoute("/growth")({
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "Growth",
      "ARR bridge waterfall, monthly ARR, and net new ARR by component.",
      "/growth",
    ),
  component: Growth,
});

type Grain = "month" | "quarter" | "t12m";

function Growth() {
  const { report, dataset, endIndex } = useAppState();
  const [grain, setGrain] = useState<Grain>("t12m");
  const rows = dataset.rows;
  const start =
    grain === "month"
      ? endIndex
      : grain === "quarter"
        ? Math.max(0, endIndex - 2)
        : t12mWindow(endIndex).start;
  const bridge = useMemo(() => arrBridge(rows, start, endIndex), [rows, start, endIndex]);
  const window = rows.slice(t12mWindow(endIndex).start, endIndex + 1);
  const offset = t12mWindow(endIndex).start;
  const line = window.map((r, i) => ({ month: r.month, arr: endingArr(rows, offset + i) }));
  const bars = window.map((r) => ({
    month: r.month,
    New: r.newArr,
    Expansion: r.expansionArr,
    Contraction: -r.contractionArr,
    Churn: -r.churnedArr,
  }));
  const first = line[0];
  const last = line[line.length - 1];
  return (
    <>
      <PageHeader title="Growth" intro="Where ARR came from and where it went." />
      <TileGrid>
        {(["endingArr", "arrGrowth", "netNewArr", "mrr"] as const).map((id) => (
          <MetricTile key={id} id={id} tile={report.tiles[id]} />
        ))}
      </TileGrid>
      <div
        className="mt-6 flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Bridge period"
      >
        <span className="text-sm text-muted-foreground">ARR bridge period:</span>
        {(["month", "quarter", "t12m"] as const).map((g) => (
          <button
            key={g}
            type="button"
            aria-pressed={grain === g}
            onClick={() => setGrain(g)}
            className={`rounded-md border px-3 py-1 text-sm ${grain === g ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-surface"}`}
          >
            {g === "month" ? "Month" : g === "quarter" ? "Quarter" : "T12M"}
          </button>
        ))}
      </div>
      <div className="mt-4 grid gap-4">
        <ChartPanel
          title={`ARR bridge, ${fmtMonthLabel(rows[start]?.month ?? "")} to ${fmtMonthLabel(rows[endIndex]?.month ?? "")}`}
          summary={`ARR moved from ${fmtMoney(bridge.begin)} to ${fmtMoney(bridge.end)}: +${fmtMoney(bridge.newArr)} new, +${fmtMoney(bridge.expansion)} expansion, -${fmtMoney(bridge.contraction)} contraction, -${fmtMoney(bridge.churn)} churn.`}
        >
          <ArrWaterfall bridge={bridge} />
        </ChartPanel>
        <div className="grid gap-4 lg:grid-cols-2">
          <ChartPanel
            title="Monthly ending ARR"
            summary={
              first && last
                ? `Ending ARR rose from ${fmtMoney(first.arr)} in ${fmtMonthLabel(first.month)} to ${fmtMoney(last.arr)} in ${fmtMonthLabel(last.month)}.`
                : ""
            }
          >
            <ArrLine data={line} />
          </ChartPanel>
          <ChartPanel
            title="Net new ARR by component"
            summary="Bars above zero are new (dark blue) and expansion (light blue) ARR; bars below zero are contraction (light orange) and churn (dark orange)."
          >
            <NnaBars data={bars} />
          </ChartPanel>
        </div>
      </div>
    </>
  );
}
