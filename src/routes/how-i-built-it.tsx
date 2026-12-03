import { createFileRoute, Link } from "@tanstack/react-router";
import { BUILD_STORY } from "@/lib/build-story";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/how-i-built-it")({
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "How I built this",
      "A cleaned-up account of the prompts behind Sheena's SaaS + AI Efficiency Calculator, with the results of each request and private details removed.",
      "/how-i-built-it",
    ),
  component: BuildStory,
});

function BuildStory() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">How I built this</h1>
        <p className="mt-1 max-w-2xl text-muted-foreground">
          These {BUILD_STORY.length} entries trace the requests that shaped the tool and what they
          produced. Prompts are lightly edited for length and clarity, with related requests
          combined and private details removed. They are not verbatim quotes.
        </p>
      </div>

      <ol className="flex flex-col gap-6">
        {BUILD_STORY.map((step, index) => (
          <li key={`${index}-${step.date} ${step.time}`} className="border-t border-border pt-5">
            <p className="text-xs uppercase tracking-[0.02em] text-muted-foreground tabular">
              {step.date} · {step.time}
            </p>
            <div className="mt-2 rounded-md border border-border bg-surface px-4 py-3">
              <p className="text-[11px] uppercase tracking-[0.02em] text-muted-foreground">
                Edited prompt
              </p>
              <p className="mt-1 text-sm font-medium leading-relaxed">{step.prompt}</p>
            </div>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {step.result}
            </p>
          </li>
        ))}
      </ol>

      <div className="border-t border-border pt-6">
        <p className="max-w-2xl text-sm text-muted-foreground">
          The calculator itself is free, runs entirely in your browser, and never sends your figures
          anywhere. The full source is on GitHub for transparency.
        </p>
        <p className="mt-3 flex flex-wrap gap-2">
          <Link
            to="/overview"
            className="inline-flex items-center rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:border-primary"
          >
            Open the calculator
          </Link>
          <Link
            to="/about"
            className="inline-flex items-center rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:border-primary"
          >
            About this tool
          </Link>
        </p>
      </div>
    </div>
  );
}
