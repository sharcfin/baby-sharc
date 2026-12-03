import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/calc/AppShell";
import { RetentionLines } from "@/components/calc/charts";
import { ChartPanel, MetricTile, TileGrid } from "@/components/calc/MetricTile";
import { fmtPct } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { beginningArr, t12mWindow } from "@/lib/metrics";
import { useAppState } from "@/state/app-state";

export const Route = createFileRoute("/retention")({
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "Retention",
      "GRR, NRR, and logo churn as T12M approximations, with a monthly trend.",
      "/retention",
    ),
  component: Retention,
});

function Retention() {
  const { report, dataset, endIndex } = useAppState();
  const rows = dataset.rows;
  const { start } = t12mWindow(endIndex);
  const data = rows.slice(start, endIndex + 1).map((r, i) => {
    const b = beginningArr(rows, start + i);
    return {
      month: r.month,
      grr: b > 0 ? (b - r.contractionArr - r.churnedArr) / b : 0,
      nrr: b > 0 ? (b + r.expansionArr - r.contractionArr - r.churnedArr) / b : 0,
    };
  });
  const avg = (k: "grr" | "nrr") => data.reduce((t, d) => t + d[k], 0) / Math.max(1, data.length);
  return (
    <>
      <PageHeader
        title="Retention"
        intro="Churn is counted at notice. GRR and NRR use a T12M approximation because inputs are aggregate; true cohort retention needs customer-level data."
      />
      <TileGrid>
        {(["grr", "nrr", "logoChurn"] as const).map((id) => (
          <MetricTile key={id} id={id} tile={report.tiles[id]} />
        ))}
      </TileGrid>
      <div className="mt-6">
        <ChartPanel
          title="Monthly GRR and NRR (not annualized)"
          summary={`Average monthly NRR was ${fmtPct(avg("nrr"))} and average monthly GRR was ${fmtPct(avg("grr"))} over the window.`}
        >
          <RetentionLines data={data} />
        </ChartPanel>
      </div>
    </>
  );
}
