import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { pageHead } from "@/lib/head";
import { DEF, type MetricId } from "@/lib/definitions";
import { fmtMonthYearLong } from "@/lib/format";
import { useAppState } from "@/state/app-state";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Landing",
      "Twelve months of operating data in, 29 metrics out: growth, retention, unit economics, cash efficiency, and how much of the work is done by people versus AI and systems.",
      "/",
    ),
  component: Landing,
});

const HEADLINE: MetricId[] = ["endingArr", "arrGrowth", "nrr", "cacPayback", "burnMultiple", "runway"];

const MODULES = [
  {
    title: "Growth",
    metrics: "Ending ARR, ARR growth, net new ARR, MRR, ARR bridge",
    to: "/growth",
  },
  {
    title: "Retention",
    metrics: "Logo churn, GRR, NRR",
    to: "/retention",
  },
  {
    title: "Unit economics",
    metrics: "Gross margin, CAC, CAC payback, magic number, LTV, LTV:CAC",
    to: "/unit-economics",
  },
  {
    title: "Efficiency and cash",
    metrics: "Net burn, burn multiple, runway, Rule of 40, FCF margin, opex per dollar of net new ARR",
    to: "/efficiency",
  },
  {
    title: "Resource mix and AI",
    metrics:
      "Revenue per employee, ARR per employee, gross profit per employee, people cost ratio, resource mix, total AI spend, AI cost ratio, AI margin drag, gross margin ex-AI",
    to: "/resource-mix",
  },
] as const;

const STEPS = [
  {
    n: "1",
    title: "Set the window",
    body: "Pick the month that ends your last 12 months, plus the ARR stage you are in.",
  },
  {
    n: "2",
    title: "Enter 12 months of data",
    body: "Type your own numbers, or start from the sample company and edit it. Inputs live in your browser.",
  },
  {
    n: "3",
    title: "Read the output",
    body: "29 metrics, the formula behind each one, and a board summary you can copy.",
  },
] as const;

function Landing() {
  const { report, isSample } = useAppState();

  return (
    <div className="flex flex-col gap-10">
      <section className="rounded-lg border border-border bg-surface p-6 md:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-primary">
          Free, no account, nothing leaves your device
        </p>
        <h1 className="mt-3 max-w-3xl text-3xl font-semibold leading-tight tracking-tight md:text-4xl">
          The balance of people, AI, and systems behind every dollar.
        </h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Most SaaS dashboards measure revenue. This one also measures how revenue gets produced.
          Twelve months of operating data in, 29 metrics out, with the formula behind each one.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Link
            to="/overview"
            className="inline-flex items-center gap-1 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Open the calculator
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/inputs"
            className="inline-flex items-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground hover:bg-accent"
          >
            Use your own data
          </Link>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold tracking-tight">What it measures</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Five modules, 29 metrics. Every number links to its definition and formula.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((m) => (
            <Link
              key={m.title}
              to={m.to}
              className="flex flex-col rounded-lg border border-border bg-surface p-4 hover:border-primary"
            >
              <span className="text-sm font-semibold">{m.title}</span>
              <span className="mt-1 text-sm text-muted-foreground">{m.metrics}</span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold tracking-tight">How it works</h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.n} className="rounded-lg border border-border bg-surface p-4">
              <span className="text-xs font-semibold text-primary">Step {s.n}</span>
              <h3 className="mt-1 text-sm font-semibold">{s.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-semibold tracking-tight">Right now on screen</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {report.companyName}, T12M to {fmtMonthYearLong(report.endMonth)}.{" "}
          {isSample
            ? "These are the sample company's numbers. Open Inputs to replace them."
            : "These are your numbers."}
        </p>
        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {HEADLINE.map((id) => (
            <div key={id} className="rounded-lg border border-border bg-surface p-3">
              <dt className="text-[11px] font-medium uppercase tracking-[0.02em] text-muted-foreground">
                {DEF[id].label}
              </dt>
              <dd className="mt-1 text-xl font-semibold tabular">{report.tiles[id].value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            to="/overview"
            className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:border-primary"
          >
            See the full overview
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/about"
            className="inline-flex items-center rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:border-primary"
          >
            About this tool
          </Link>
          <Link
            to="/glossary"
            className="inline-flex items-center rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:border-primary"
          >
            Glossary
          </Link>
        </div>
      </section>
    </div>
  );
}
