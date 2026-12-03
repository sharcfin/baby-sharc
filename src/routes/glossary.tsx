import { createFileRoute } from "@tanstack/react-router";
import { Fragment, type ReactNode } from "react";
import glossary from "../../docs/glossary.md?raw";
import { PageHeader } from "@/components/calc/AppShell";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/glossary")({
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "Glossary",
      "Every metric's definition and formula, with benchmark sources.",
      "/glossary",
    ),
  component: Glossary,
});

/** Minimal renderer for the headings, paragraphs and lists docs/glossary.md uses. */
function renderMarkdown(md: string): ReactNode[] {
  const out: ReactNode[] = [];
  let list: string[] = [];
  const flush = (k: number) => {
    if (list.length)
      out.push(
        <ul key={`l${k}`} className="mb-3 list-disc space-y-1 pl-5 text-sm">
          {list.map((l, i) => (
            <li key={i}>{l}</li>
          ))}
        </ul>,
      );
    list = [];
  };
  md.split("\n").forEach((line, k) => {
    if (line.startsWith("- ")) {
      list.push(line.slice(2));
      return;
    }
    flush(k);
    if (line.startsWith("# ")) return; // page title rendered by PageHeader
    if (line.startsWith("## "))
      out.push(
        <h2
          key={k}
          className="mt-8 mb-2 border-b border-border pb-1 text-lg font-semibold text-primary"
        >
          {line.slice(3)}
        </h2>,
      );
    else if (line.startsWith("### "))
      out.push(
        <h3 key={k} className="mt-4 mb-1 font-semibold">
          {line.slice(4)}
        </h3>,
      );
    else if (line.trim())
      out.push(
        <p key={k} className="mb-2 text-sm">
          {line}
        </p>,
      );
  });
  flush(-1);
  return out;
}

function Glossary() {
  return (
    <>
      <PageHeader
        title="Glossary"
        intro="Definitions and formulas match the metrics in the app word for word."
      />
      <p id="framework" className="mb-4 rounded-lg border border-border bg-surface p-4 text-sm">
        <span className="font-semibold">Framework metrics</span> (resource mix and AI) have no
        public benchmark. They follow this calculator's framework for how revenue gets produced: the
        balance of people, AI, and systems.
      </p>
      <div className="max-w-3xl">
        {renderMarkdown(glossary).map((n, i) => (
          <Fragment key={i}>{n}</Fragment>
        ))}
      </div>
    </>
  );
}
