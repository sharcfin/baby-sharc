import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/calc/AppShell";
import { SharcUpgrade } from "@/components/calc/SharcPositioning";
import { boardSummaryMarkdown, buildBoardSummary } from "@/lib/boardSummary";
import { pageHead } from "@/lib/head";
import { useAppState } from "@/state/app-state";

export const Route = createFileRoute("/board-summary")({
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "Board summary",
      "A deterministic, MD&A-style board narrative built from every metric read. Copy, download as Markdown, or print to PDF.",
      "/board-summary",
    ),
  component: BoardSummaryPage,
});

const btn =
  "inline-flex items-center justify-center rounded-md border border-border px-3 py-1.5 text-sm hover:bg-surface";

function BoardSummaryPage() {
  const { report, isSample } = useAppState();
  const [outlook, setOutlook] = useState("");
  const date = useMemo(
    () =>
      new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
    [],
  );
  const summary = buildBoardSummary(report, date);
  const md = boardSummaryMarkdown(summary, outlook);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(md);
      toast.success("Board summary copied");
      window.__lovableEvents?.track?.("project.calculator_interaction", {
        action: "summary_copied",
        own_data: !isSample,
      });
    } catch {
      toast.error("Copy failed. Use Download instead.");
    }
  };
  const downloadMd = () => {
    const url = URL.createObjectURL(new Blob([md], { type: "text/markdown" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${report.companyName.replace(/\W+/g, "-").toLowerCase()}-board-summary.md`;
    a.click();
    URL.revokeObjectURL(url);
    window.__lovableEvents?.track?.("project.calculator_interaction", {
      action: "summary_downloaded",
      own_data: !isSample,
    });
  };

  return (
    <>
      <div className="no-print">
        <PageHeader
          title="Board summary"
          intro="Every sentence traces to a metric and a formula. Same inputs, same text. Nothing is saved or sent."
        />
        <div className="mb-6 flex flex-wrap gap-2">
          <button type="button" className={btn} onClick={() => void copy()}>
            Copy
          </button>
          <button type="button" className={btn} onClick={downloadMd}>
            Download Markdown
          </button>
          <button
            type="button"
            className={btn}
            onClick={() => {
              window.print();
              window.__lovableEvents?.track?.("project.calculator_interaction", {
                action: "summary_print_requested",
                own_data: !isSample,
              });
            }}
          >
            Print to PDF
          </button>
        </div>
      </div>
      <article className="max-w-3xl rounded-lg border border-border bg-background p-6 print:border-0 print:p-0">
        <h1 className="text-2xl font-semibold text-primary">{summary.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{summary.subtitle}</p>
        {summary.sections.map((s) => (
          <section key={s.title} className="mt-5">
            <h2 className="text-base font-semibold text-primary">{s.title}</h2>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
              {s.lines.map((l, i) => (
                <li key={i}>{l}</li>
              ))}
            </ul>
          </section>
        ))}
        <section className="mt-5">
          <h2 className="text-base font-semibold text-primary">Watch items</h2>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
            {summary.watchItems.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </section>
        <section className="mt-5">
          <h2 className="text-base font-semibold text-primary">Management outlook</h2>
          <label className="no-print mt-1 block text-xs text-muted-foreground" htmlFor="outlook">
            Written by you. The calculator does not write forward-looking statements.
          </label>
          <textarea
            id="outlook"
            className="no-print mt-1 min-h-28 w-full rounded-md border border-border bg-background p-3 text-sm"
            value={outlook}
            onChange={(e) => setOutlook(e.target.value)}
          />
          <p className="hidden whitespace-pre-wrap text-sm print:block">
            {outlook || "To be written by management."}
          </p>
        </section>
        <SharcUpgrade placement="board_summary" />
        <footer className="mt-6 border-t border-border pt-3 text-xs text-muted-foreground">
          {summary.footer.map((f) => (
            <p key={f}>{f}</p>
          ))}
        </footer>
      </article>
    </>
  );
}
