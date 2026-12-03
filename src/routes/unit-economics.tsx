import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/calc/AppShell";
import { MetricTile, TileGrid } from "@/components/calc/MetricTile";
import { pageHead } from "@/lib/head";
import { useAppState } from "@/state/app-state";

export const Route = createFileRoute("/unit-economics")({
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "Unit economics",
      "Gross margin, CAC, gross-margin-adjusted CAC payback, magic number, LTV, and LTV:CAC.",
      "/unit-economics",
    ),
  component: UnitEconomics,
});

function UnitEconomics() {
  const { report } = useAppState();
  return (
    <>
      <PageHeader
        title="Unit economics"
        intro="Quarterly metrics use the latest quarter with the prior quarter's S&M. Hover the info icon on any tile for its formula."
      />
      <TileGrid>
        {(["grossMargin", "cac", "cacPayback", "magicNumber", "ltv", "ltvToCac"] as const).map(
          (id) => (
            <MetricTile key={id} id={id} tile={report.tiles[id]} />
          ),
        )}
      </TileGrid>
    </>
  );
}
