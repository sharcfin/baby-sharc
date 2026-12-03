import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/calc/AppShell";
import { MixBars, MixLegend } from "@/components/calc/charts";
import { ChartPanel, MetricTile, TileGrid } from "@/components/calc/MetricTile";
import { fmtMoney, fmtPct } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { classSpend, RESOURCE_CLASSES, t12mWindow } from "@/lib/metrics";
import { useAppState } from "@/state/app-state";

export const Route = createFileRoute("/resource-mix")({
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "Resource mix and AI",
      "Spend by resource class (People, Outsourced, AI, Systems, Other), productivity per employee, AI cost ratio, and AI margin drag.",
      "/resource-mix",
    ),
  component: ResourceMix,
});

function ResourceMix() {
  const { report, dataset, endIndex } = useAppState();
  const { start } = t12mWindow(endIndex);
  const data = dataset.rows
    .slice(start, endIndex + 1)
    .map((r) => ({ month: r.month, ...classSpend(r) }));
  const mix = report.mix;
  return (
    <>
      <PageHeader
        title="Resource mix and AI"
        intro="Spend is grouped by resource class. AI includes product AI cost and operating AI spend. Metrics tagged Framework have no public benchmark."
      />
      <ChartPanel
        title="Spend by resource class"
        summary={
          mix
            ? `Over the window, total spend was ${fmtMoney(mix.total)}: ${RESOURCE_CLASSES.map((k) => `${k} ${fmtPct(mix.share[k])}`).join(", ")}.`
            : "No spend entered."
        }
      >
        <MixBars data={data} />
      </ChartPanel>
      <div className="mt-2 mb-6">
        <MixLegend />
      </div>
      <TileGrid>
        {(
          [
            "resourceMix",
            "revenuePerEmployee",
            "arrPerEmployee",
            "gpPerEmployee",
            "peopleCostRatio",
            "totalAiSpend",
            "aiCostRatio",
            "aiMarginDrag",
            "gmExAi",
          ] as const
        ).map((id) => (
          <MetricTile key={id} id={id} tile={report.tiles[id]} />
        ))}
      </TileGrid>
    </>
  );
}
