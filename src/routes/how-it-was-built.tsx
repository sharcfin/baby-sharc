import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  BUILD_PRINCIPLES,
  BUILD_STAGES,
  CHANGE_REQUEST_FIELDS,
  REVIEW_FINDINGS,
} from "@/lib/build-method";
import { SITE_URL } from "@/lib/head";

export const Route = createFileRoute("/how-it-was-built")({
  staticData: { sitemap: true },
  head: () => {
    const title = "How this calculator was built";
    const description =
      "A six-stage method for building a trustworthy finance tool with an AI coding assistant: define, specify, prepare test data, build, verify, ship.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { property: "og:url", content: `${SITE_URL}/how-it-was-built` },
        { name: "twitter:card", content: "summary" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
      ],
      links: [{ rel: "canonical", href: `${SITE_URL}/how-it-was-built` }],
    };
  },
  component: BuildMethod,
});

function BuildMethod() {
  return (
    <article className="mx-auto max-w-[720px] space-y-12 py-4 text-base leading-relaxed sm:py-8">
      <header>
        <h1 className="text-3xl font-semibold leading-tight sm:text-4xl">
          How this calculator was built
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          A repeatable method for building a finance tool people can trust, using an AI coding
          assistant. Six stages, each with the work it produces and the check that closes it.
        </p>
      </header>

      <section aria-labelledby="principles">
        <h2 id="principles" className="text-2xl font-semibold">
          Principles
        </h2>
        <ol className="mt-5 list-decimal space-y-3 pl-6 marker:text-primary">
          {BUILD_PRINCIPLES.map((principle) => (
            <li key={principle.lead} className="pl-1">
              <strong className="font-semibold">{principle.lead}</strong> {principle.detail}
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="six-stages">
        <h2 id="six-stages" className="text-2xl font-semibold">
          The six stages
        </h2>
        <ol className="mt-6 space-y-10">
          {BUILD_STAGES.map((stage, index) => (
            <li key={stage.title} className="border-t border-border pt-6">
              <h3 className="text-xl font-semibold leading-snug">
                <span className="text-primary">{index + 1}.</span> {stage.title}
              </h3>
              <dl className="mt-5 space-y-4">
                <div>
                  <dt className="inline font-semibold">Goal: </dt>
                  <dd className="inline">{stage.goal}</dd>
                </div>
                <div>
                  <dt className={stage.points ? "font-semibold" : "inline font-semibold"}>
                    {stage.workLabel}:{" "}
                  </dt>
                  <dd className={stage.points ? "mt-2" : "inline"}>
                    {stage.description}
                    {stage.points ? (
                      <ul className="list-disc space-y-2 pl-5">
                        {stage.points.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                    ) : null}
                  </dd>
                </div>
                {stage.example ? (
                  <div>
                    <dt className="font-semibold">Example prompt:</dt>
                    <dd className="mt-2">
                      <blockquote className="border-l-2 border-primary bg-surface px-4 py-3 text-sm leading-relaxed">
                        {stage.example}
                      </blockquote>
                    </dd>
                  </div>
                ) : null}
                <div className="border-l-2 border-border pl-4">
                  <dt className="font-semibold">Check before moving on:</dt>
                  <dd className="mt-1">{stage.check}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="change-requests" className="border-t border-border pt-8">
        <h2 id="change-requests" className="text-2xl font-semibold">
          Handling change requests
        </h2>
        <p className="mt-4">Every change after the first build goes through a ticket:</p>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          {CHANGE_REQUEST_FIELDS.map((field) => (
            <li key={field.lead}>
              <strong className="font-semibold">{field.lead}</strong> {field.detail}
            </li>
          ))}
        </ul>
        <p className="mt-4">
          After each ticket ships, the code and live site are checked against its acceptance
          criteria before the next one starts.
        </p>
      </section>

      <section aria-labelledby="review-findings" className="border-t border-border pt-8">
        <h2 id="review-findings" className="text-2xl font-semibold">
          What review caught
        </h2>
        <p className="mt-4">
          Most of the important problems in this build were found in review, after the main build
          passed its tests.
        </p>
        <table className="mt-5 hidden w-full table-fixed text-left text-sm leading-relaxed md:table">
          <thead>
            <tr className="border-b border-border">
              {["What happened", "How it was caught", "The lesson"].map((label) => (
                <th
                  key={label}
                  scope="col"
                  className="px-3 py-3 align-top font-semibold first:pl-0 last:pr-0"
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {REVIEW_FINDINGS.map((finding) => (
              <tr key={finding.happened} className="border-b border-border">
                <td className="py-4 pr-3 align-top">{finding.happened}</td>
                <td className="px-3 py-4 align-top text-muted-foreground">{finding.caught}</td>
                <td className="py-4 pl-3 align-top">{finding.lesson}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <ul className="mt-5 space-y-4 md:hidden">
          {REVIEW_FINDINGS.map((finding) => (
            <li key={finding.happened} className="rounded-lg border border-border p-4">
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="font-semibold">What happened</dt>
                  <dd className="mt-1">{finding.happened}</dd>
                </div>
                <div>
                  <dt className="font-semibold">How it was caught</dt>
                  <dd className="mt-1 text-muted-foreground">{finding.caught}</dd>
                </div>
                <div>
                  <dt className="font-semibold">The lesson</dt>
                  <dd className="mt-1">{finding.lesson}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="tools-used" className="border-t border-border pt-8">
        <h2 id="tools-used" className="text-2xl font-semibold">
          Tools used
        </h2>
        <p className="mt-4">
          An AI coding assistant for prompt-to-code development, TypeScript and React, Vitest for
          automated tests, and GitHub for version control and automated test runs. The method
          applies to any comparable stack.
        </p>
      </section>

      <footer className="border-t border-border pt-6">
        <p className="text-sm text-muted-foreground">
          The calculator itself is free, runs entirely in your browser, and never sends your figures
          anywhere. The full source is on GitHub for transparency.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button asChild variant="outline" className="shadow-none">
            <Link to="/overview">
              Open the calculator
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="outline" className="shadow-none">
            <Link to="/about">
              About this tool
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </footer>
    </article>
  );
}
