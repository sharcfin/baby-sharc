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
      "See what's really driving your SaaS growth. Free calculator: ARR bridge, retention, CAC payback, burn, and the people, AI, and systems mix behind every dollar. Board-ready summary in minutes.",
      "/",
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
            <span className="block text-5xl leading-[1.05] sm:text-7xl">Sharc Free Demo</span>{" "}
            <span className="mt-3 block text-lg font-medium text-primary sm:text-2xl">
              SaaS + AI Efficiency Calculator
            </span>
          </h1>
        </div>
      </div>
      <p className="mt-10 max-w-2xl text-xl font-medium leading-snug sm:text-2xl">
        A free demo for SaaS founders, finance leaders, and operators.
      </p>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
        Revenue growth and surface level metrics can hide a leaky customer base, acquisition costs taking too long to pay back,
        and spending that shortens your runway. Looking at metrics in isolation can also leave
        expansion opportunities and a more efficient people, AI, and systems mix unexplored.
      </p>
      <p className="mt-4 max-w-2xl text-base leading-relaxed sm:text-lg">
        Sharc delivers a comprehensive view, instantly. See where growth is leaking, what it costs to win it, and
        where to focus next, then take a clear summary into your next board or budget discussion.
      </p>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
        Built to instantly deliver SaaS analysis that's easier to understand and use, offered free as a
        working proof case. No account or email required. Your numbers never leave your browser.
      </p>
      <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
        <Button asChild size="lg" className="h-12 px-6 shadow-none">
          <Link
            to="/overview"
            onClick={() =>
              track("project.calculator_entered", {
                destination: "overview",
              })
            }
          >
            Explore the demo
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
        <Button asChild variant="ghost" size="lg" className="h-12 px-6 text-muted-foreground">
          <Link
            to="/inputs"
            onClick={() =>
              track("project.calculator_entered", {
                destination: "inputs",
              })
            }
          >
            Check your own numbers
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
