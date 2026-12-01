import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/head";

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
      <p className="text-sm font-medium text-primary">
        Free, no account, nothing leaves your device
      </p>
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
    </section>
  );
}
