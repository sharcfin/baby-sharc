import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/calc/AppShell";
import { MetricTile, TileGrid } from "@/components/calc/MetricTile";
import { pageHead } from "@/lib/head";
import type { MetricId } from "@/lib/definitions";
import { useAppState } from "@/state/app-state";

export const Route = createFileRoute("/overview")({
  head: () =>
    pageHead(
      "Overview",
      "Most SaaS dashboards measure revenue. This one also measures how revenue gets produced: the balance of people, AI, and systems behind every dollar.",
      "/overview",
    ),
  component: Overview,
});

const HEADLINE: MetricId[] = ["endingArr", "arrGrowth", "nrr", "cacPayback", "burnMultiple", "runway"];

function Overview() {
  const { report, isSample, dataset } = useAppState();
  return (
    <>
      {isSample ? (
        <div className="mb-6 flex flex-col gap-3 rounded-lg border border-primary/40 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm">
            <span className="font-semibold">Showing sample company: {dataset.companyName}.</span>{" "}
            A fictional AI-native B2B SaaS company. Replace it with your own numbers; they never leave your browser.
          </p>
          <Link to="/inputs" className="inline-flex shrink-0 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
            Use your own data
          </Link>
        </div>
      ) : null}
      <PageHeader
        title="Overview"
        intro="Most SaaS dashboards measure revenue. This one also measures how revenue gets produced: the balance of people, AI, and systems behind every dollar."
      />
      <TileGrid>
        {HEADLINE.map((id) => (
          <MetricTile key={id} id={id} tile={report.tiles[id]} />
        ))}
      </TileGrid>
    </>
  );
}
