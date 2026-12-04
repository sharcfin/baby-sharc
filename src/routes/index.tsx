import { track } from "@/lib/analytics";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, BookOpen, Github } from "lucide-react";
import { Button } from "@/components/ui/button";
import iconAsset from "@/assets/baby-sharc-icon.png.asset.json";
import { pageHead } from "@/lib/head";
import { GITHUB_URL } from "@/lib/links";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "Landing",
      "A free, working Sharc demo for SaaS founders, CFOs, and operators. Enter your core metrics and get a board-ready read on retention, CAC payback, burn, and where to focus next.",
      "/",
      "Sharc | Find where your SaaS growth is leaking",
    ),
  component: Landing,
});

function Landing() {
  return (
    <section className="mx-auto w-full max-w-4xl py-12 sm:py-20 lg:py-24">
      <div className="flex items-center gap-4 sm:gap-6">
        <img
          src={iconAsset.url}
          width={96}
          height={96}
          alt=""
          aria-hidden="true"
          className="h-16 w-16 shrink-0 object-contain sm:h-24 sm:w-24"
        />
        <div className="min-w-0">
          <h1 className="font-semibold">
            <span className="block text-4xl leading-[1.08] sm:text-6xl">
              Find where your SaaS growth is leaking.
            </span>
            <span className="mt-3 block text-lg font-medium text-primary sm:text-2xl">
              SaaS + AI Efficiency Calculator
            </span>
          </h1>
        </div>
      </div>
      <p className="mt-10 max-w-2xl text-xl font-medium leading-snug sm:text-2xl">
        A free, working Sharc demo for SaaS founders, CFOs, and operators. Enter your core metrics
        and get a board-ready read on retention, CAC payback, burn, and where to focus next.
      </p>

      <section aria-labelledby="why-it-matters" className="mt-10">
        <h2 id="why-it-matters" className="text-xl font-semibold">
          Why it matters
        </h2>
        <p className="mt-2 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Top-line growth can mask churn, slow CAC payback, and spending that shortens your runway.
          Metrics read one at a time also hide expansion upside and a leaner mix of people, AI, and
          systems. Sharc reads them together.
        </p>
      </section>

      <section aria-labelledby="how-it-works" className="mt-8">
        <h2 id="how-it-works" className="text-xl font-semibold">
          How it works
        </h2>
        <ol className="mt-3 max-w-2xl list-decimal space-y-2 pl-5 text-base leading-relaxed sm:text-lg">
          <li>
            <span className="font-semibold">Enter your numbers:</span> monthly ARR moves, customer
            counts, revenue and costs, spend by function and by resource class, headcount, and cash.
            Thirteen months, typed in or imported as CSV.
          </li>
          <li>
            <span className="font-semibold">Sharc connects them:</span> retention, unit economics,
            burn, and runway in one view.
          </li>
          <li>
            <span className="font-semibold">Take it to the room:</span> a plain-language summary
            ready for your next board or budget discussion.
          </li>
        </ol>
      </section>

      <section aria-labelledby="what-you-see" className="mt-8">
        <h2 id="what-you-see" className="text-xl font-semibold">
          What you'll see
        </h2>
        <ul className="mt-3 max-w-2xl list-disc space-y-1 pl-5 text-base leading-relaxed sm:text-lg">
          <li>Where growth is leaking</li>
          <li>What it costs to win each new dollar</li>
          <li>Where to focus next</li>
        </ul>
      </section>

      <p className="mt-8 max-w-2xl text-base font-medium leading-relaxed sm:text-lg">
        Free and anonymous. Your numbers stay in your browser.
      </p>
      <div className="mt-6">
        <Button asChild size="lg" className="h-12 px-6 shadow-none">
          <Link
            to="/inputs"
            onClick={() =>
              track("project.calculator_entered", {
                destination: "inputs",
              })
            }
          >
            Run my analysis
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </div>

      <section aria-labelledby="behind-the-build" className="mt-10 border-t border-border pt-6">
        <h2 id="behind-the-build" className="text-xl font-semibold">
          Explore how this was built
        </h2>
        <p className="mt-2 max-w-2xl text-base leading-relaxed text-muted-foreground">
          Read the code on GitHub, or explore the six-stage method behind the calculator, with
          example prompts, review checks and lessons learned. Shared for transparency and learning.
        </p>
        <div className="mt-4 flex flex-col items-start gap-3 sm:flex-row">
          <Button asChild variant="outline" className="h-11 px-4 shadow-none">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              onClick={() =>
                track("project.external_link_clicked", {
                  action: "github_opened",
                })
              }
            >
              <Github aria-hidden="true" />
              View code on GitHub
              <ArrowUpRight aria-hidden="true" />
            </a>
          </Button>
          <Button asChild variant="outline" className="h-11 px-4 shadow-none">
            <Link to="/how-it-was-built">
              <BookOpen aria-hidden="true" />
              Read how it was built
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          All rights reserved. Using the project’s contents requires approval.
        </p>
      </section>
    </section>
  );
}
