import { createFileRoute, Link } from "@tanstack/react-router";
import { BUILD_STORY } from "@/lib/build-story";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/how-i-built-it")({
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "How I built this",
      "The prompts that built this calculator, in order, with what each one produced. Every feature here started as a written request.",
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
          Every feature here started as a written prompt. These are the {BUILD_STORY.length} that
          shaped the tool, in order, with what each one produced. The wording is the owner's,
          trimmed for length.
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
                Prompt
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
