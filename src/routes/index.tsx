import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/head";
import { GITHUB_URL } from "@/lib/links";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Landing",
      "Twelve months of operating data in, 29 metrics out: growth, retention, unit economics, cash efficiency, and how much of the work is done by people versus AI and systems.",
      "/",
    ),
  component: Landing,
});

function Landing() {
  return (
    <section className="mx-auto w-full max-w-4xl py-12 sm:py-20 lg:py-24">
      <h1 className="mt-6 max-w-3xl text-4xl font-semibold leading-[1.15] sm:text-5xl">
        The balance of people, AI, and systems behind every dollar.
      </h1>
      <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
        Most SaaS dashboards measure revenue. This one also measures how revenue gets produced.
        Twelve months of operating data in, 29 metrics out, with the formula behind each one.
      </p>
      <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
        <Button asChild size="lg" className="h-12 px-6 shadow-none">
          <Link to="/overview" onClick={() => window.__lovableEvents?.track?.("project.calculator_entered", { destination: "overview" })}>
            Open the calculator
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
        <Button asChild variant="ghost" size="lg" className="h-12 px-6 text-muted-foreground">
          <Link to="/inputs" onClick={() => window.__lovableEvents?.track?.("project.calculator_entered", { destination: "inputs" })}>Use your own data</Link>
        </Button>
      </div>
      <p className="mt-10 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        The project is also on GitHub, open for review and use directly.{" "}
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noreferrer"
          onClick={() => window.__lovableEvents?.track?.("project.external_link_clicked", { action: "github_opened" })}
          className="inline-flex items-center gap-1 font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-primary"
        >
          Open it on GitHub
          <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
        </a>
      </p>
    </section>
  );
}
