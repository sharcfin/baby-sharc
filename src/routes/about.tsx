import { createFileRoute, Link } from "@tanstack/react-router";
import { pageHead } from "@/lib/head";
import { BENCHMARK_SOURCE } from "@/lib/benchmarks";
import { fmtMonthYearLong } from "@/lib/format";

export const Route = createFileRoute("/about")({
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "About",
      "Why this calculator exists, how the numbers are built, what v1 leaves out, and what happens to your data.",
      "/about",
    ),
  component: About,
});

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-border pt-6">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      <div className="mt-2 max-w-2xl text-sm text-muted-foreground">{children}</div>
    </section>
  );
}

function About() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">About this tool</h1>
        <p className="mt-1 max-w-2xl text-muted-foreground">
          A SaaS company today runs on three kinds of capacity: people, AI, and systems. Most dashboards
          report revenue and say nothing about that mix. This one reports both.
        </p>
      </div>

      <Section title="Why it exists">
        <p>
          Founders and finance leads keep asking the same question in different words: is the growth we
          bought worth what it cost, and how much of it is being produced by people versus AI? Answering it
          needs about 12 months of operating data and a fixed list of formulas. This tool is that list,
          turned into a screen, so the answer does not change depending on who built the spreadsheet.
        </p>
      </Section>

      <Section title="How the numbers are built">
        <ul className="flex list-disc flex-col gap-2 pl-5">
          <li>
            Growth and efficiency use the trailing 12 months ending at the month you pick. Unit economics
            use the latest quarter, with CAC against the prior quarter's sales and marketing spend.
          </li>
          <li>GRR and NRR are T12M approximations from monthly data, not cohort-level retention.</li>
          <li>Churn counts at notice, not at the end of the contract term.</li>
          <li>Stock-based compensation stays separate from payroll and never sits inside the people cost ratio.</li>
          <li>Runway uses the average monthly net burn over the last three months.</li>
          <li>
            A metric that has no honest answer shows as n/m, with the reason next to it, rather than a zero.
          </li>
        </ul>
      </Section>

      <Section title="Benchmarks">
        <p>
          Benchmark bands come from Benchmarkit 2026, last updated{" "}
          {fmtMonthYearLong(BENCHMARK_SOURCE.lastUpdated)}. The bands are built in but stay hidden until
          Benchmarkit gives written permission to republish them. Metrics that belong to the resource-mix
          framework have no public benchmark, so they carry no band at all.
        </p>
      </Section>

      <Section title="What v1 leaves out">
        <p>
          No accounts, no saved scenarios, no AI chat, no AI-adjusted FTE, no unit cost of work, no AI
          leverage ratio, and no allocation recommendations. Those live in Sharc, not here.
        </p>
      </Section>

      <Section title="Your data">
        <p>
          Everything runs in your browser. What you type is stored on your device and never uploaded, so
          there is no server to read it and no account to sign up for. Clearing your browser data clears
          the tool's memory of it.
        </p>
      </Section>

      <Section title="Who made it">
        <p>
          Sheena Weinberg, founder of{" "}
          <a
            className="text-primary underline-offset-2 hover:underline"
            href="https://sharc.ai"
            target="_blank"
            rel="noreferrer"
          >
            Sharc
          </a>
          . For educational and benchmarking purposes; not financial or investment advice.
        </p>
        <p className="mt-3 flex flex-wrap gap-2">
          <Link
            to="/overview"
            className="inline-flex items-center rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:border-primary"
          >
            Open the calculator
          </Link>
          <Link
            to="/glossary"
            className="inline-flex items-center rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:border-primary"
          >
            Glossary and formulas
          </Link>
          <Link
            to="/inputs"
            className="inline-flex items-center rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:border-primary"
          >
            Inputs
          </Link>
        </p>
      </Section>
    </div>
  );
}
