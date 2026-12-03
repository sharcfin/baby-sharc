import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/calc/AppShell";
import { BurnBars } from "@/components/calc/charts";
import { ChartPanel, MetricTile, TileGrid } from "@/components/calc/MetricTile";
import { fmtMoney, fmtMonthLabel } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { monthlyNetBurn, t12mWindow } from "@/lib/metrics";
import { useAppState } from "@/state/app-state";

export const Route = createFileRoute("/efficiency")({
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "Efficiency and cash",
      "Net burn, burn multiple, runway, Rule of 40, FCF margin, and opex per dollar of net new ARR.",
      "/efficiency",
    ),
  component: Efficiency,
});

function Efficiency() {
  const { report, dataset, endIndex } = useAppState();
  const burns = monthlyNetBurn(dataset.rows);
  const { start } = t12mWindow(endIndex);
  const data = dataset.rows
    .slice(start, endIndex + 1)
    .map((r, i) => ({ month: r.month, burn: burns[start + i] ?? null }))
    .filter((d): d is { month: string; burn: number } => d.burn !== null);
  const peak = data.reduce<{ month: string; burn: number } | null>(
    (a, b) => (!a || b.burn > a.burn ? b : a),
    null,
  );
  const lastBar = data[data.length - 1];
  return (
    <>
      <PageHeader
        title="Efficiency and cash"
        intro="Runway uses the last three months' burn; everything else is T12M. Stock-based compensation is shown separately and excluded."
      />
      <TileGrid>
        {(
          ["netBurn", "burnMultiple", "runway", "ruleOf40", "fcfMargin", "opexPerNna"] as const
        ).map((id) => (
          <MetricTile key={id} id={id} tile={report.tiles[id]} />
        ))}
      </TileGrid>
      <div className="mt-6">
        <ChartPanel
          title="Monthly net burn"
          summary={
            peak && lastBar
              ? `Monthly burn peaked at ${fmtMoney(peak.burn)} in ${fmtMonthLabel(peak.month)} and was ${fmtMoney(lastBar.burn)} in ${fmtMonthLabel(lastBar.month)}.`
              : "Needs at least two months of cash balances."
          }
        >
          <BurnBars data={data} />
        </ChartPanel>
      </div>
    </>
  );
}
