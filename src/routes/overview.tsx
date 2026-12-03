import { createFileRoute, Link } from "@tanstack/react-router";
import { OverviewIntro, BookingCta } from "@/components/calc/ContactPositioning";
import { MetricTile, TileGrid } from "@/components/calc/MetricTile";
import { SampleSwitcher } from "@/components/calc/SampleSwitcher";
import { pageHead } from "@/lib/head";
import { getSample } from "@/lib/samples";
import { findOpportunities } from "@/lib/opportunities";
import type { MetricId } from "@/lib/definitions";
import { useAppState } from "@/state/app-state";

export const Route = createFileRoute("/overview")({
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "Overview",
      "Most SaaS dashboards measure revenue. This one also measures how revenue gets produced: the balance of people, AI, and systems behind every dollar.",
      "/overview",
    ),
  component: Overview,
});

const HEADLINE: MetricId[] = [
  "endingArr",
  "arrGrowth",
  "nrr",
  "cacPayback",
  "burnMultiple",
  "runway",
];

function Overview() {
  const { report, isSample, dataset, sampleId } = useAppState();
  const opps = findOpportunities(report);
  return (
    <>
      <OverviewIntro />
      {isSample ? (
        <div className="mb-6 flex flex-col gap-3 rounded-lg border border-primary/40 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-col gap-3">
            <p className="text-sm">
              <span className="font-semibold">Showing sample company: {dataset.companyName}.</span>{" "}
              {getSample(sampleId).blurb} Replace it with your own numbers; they never leave your
              browser.
            </p>
            <SampleSwitcher />
          </div>
          <Link
            to="/inputs"
            className="inline-flex shrink-0 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Use your own data
          </Link>
        </div>
      ) : null}
      <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0">
          <TileGrid>
            {HEADLINE.map((id) => (
              <MetricTile key={id} id={id} tile={report.tiles[id]} />
            ))}
          </TileGrid>
          <BookingCta placement="overview" />
        </div>
        <aside
          aria-labelledby="opps"
          className="min-w-0 rounded-lg border border-border bg-surface p-4 xl:self-start"
        >
          <h2 id="opps" className="text-base font-semibold">
            Top efficiency opportunities
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Fixed rules of thumb applied to your numbers, biggest gap first. No AI, nothing leaves
            your browser.
          </p>
          {opps.length === 0 ? (
            <p className="mt-3 text-sm">
              No metric is past its rule-of-thumb threshold for this period.
            </p>
          ) : (
            <ol className="mt-3 flex flex-col gap-3">
              {opps.map((o) => (
                <li key={o.id} className="rounded-lg border border-border bg-background p-3">
                  <h3 className="font-semibold">{o.title}</h3>
                  <p className="mt-1 text-sm tabular text-primary">{o.value}</p>
                  <p className="mt-2 text-sm text-muted-foreground">{o.why}</p>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-sm">
                    {o.fixes.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          )}
        </aside>
      </div>
    </>
  );
}
