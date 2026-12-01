import { Link, useLocation } from "@tanstack/react-router";
import { ArrowRight, Moon, Sun } from "lucide-react";
import type { ReactNode } from "react";
import iconAsset from "@/assets/baby-sharc-icon.png.asset.json";
import lockupAsset from "@/assets/baby-sharc-lockup.png.asset.json";
import { Button } from "@/components/ui/button";
import { BENCHMARK_SOURCE, STAGES } from "@/lib/benchmarks";
import { DISCLAIMER } from "@/lib/boardSummary";
import { fmtMonthLabel, fmtMonthYearLong } from "@/lib/format";
import type { StageId } from "@/lib/types";
import { useAppState } from "@/state/app-state";

export const NAV = [
  { to: "/overview", label: "Overview" },
  { to: "/growth", label: "Growth" },
  { to: "/retention", label: "Retention" },
  { to: "/unit-economics", label: "Unit Economics" },
  { to: "/efficiency", label: "Efficiency & Cash" },
  { to: "/resource-mix", label: "Resource Mix & AI" },
  { to: "/board-summary", label: "Board Summary" },
  { to: "/inputs", label: "Inputs" },
  { to: "/glossary", label: "Glossary" },
  { to: "/about", label: "About" },
] as const;

/** Pages that explain the tool rather than measure a company. */
const MARKETING_PATHS = new Set<string>(["/", "/about"]);

/** Uploaded baby sharc brand mark. */
export function SharkMark({ size = 32 }: { size?: number }) {
  return <img src={iconAsset.url} width={size} height={size} alt="" aria-hidden="true" className="shrink-0 object-contain" />;
}

const selectCls =
  "h-8 rounded-md border border-border bg-background px-2 text-sm text-foreground tabular";

export function AppShell({ children }: { children: ReactNode }) {
  const { dataset, isSample, endIndex, setEndIndex, stage, setStage, theme, toggleTheme } = useAppState();
  const { pathname } = useLocation();
  const isMarketing = MARKETING_PATHS.has(pathname);
  const isLanding = pathname === "/";

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-background focus:p-2">
        Skip to content
      </a>
      <header className="no-print sticky top-0 z-30 border-b border-border bg-background">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 md:px-6">
          <Link to="/" aria-label="SaaS + AI Efficiency Calculator" className="flex min-w-0 items-center gap-2">
            {isMarketing ? (
              <img src={lockupAsset.url} alt="baby sharc, SaaS + AI Efficiency Calculator" width={252} height={72} className="h-16 w-56 object-contain dark:hidden" />
            ) : null}
            <span className={isMarketing ? "hidden min-w-0 items-center gap-2 dark:flex" : "flex min-w-0 items-center gap-2"}>
              <SharkMark />
              <span className="truncate text-sm font-semibold">SaaS + AI Efficiency Calculator</span>
            </span>
          </Link>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            {isLanding ? null : isMarketing ? (
              <Link
                to="/overview"
                className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                Open calculator
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <span className="max-w-40 truncate text-sm font-semibold" title={dataset.companyName}>{dataset.companyName}</span>
                <label className="flex items-center gap-1 text-xs text-muted-foreground">
                  Period
                  <select
                    aria-label="Period end month"
                    className={selectCls}
                    value={endIndex}
                    onChange={(e) => {
                      setEndIndex(Number(e.target.value));
                      window.__lovableEvents?.track?.("project.calculator_interaction", { action: "period_changed", own_data: !isSample });
                    }}
                  >
                    {dataset.rows.map((r, i) => (
                      <option key={r.month} value={i}>T12M to {fmtMonthLabel(r.month)}</option>
                    ))}
                  </select>
                </label>
                <label className="flex items-center gap-1 text-xs text-muted-foreground">
                  ARR stage
                  <select aria-label="ARR stage" className={selectCls} value={stage} onChange={(e) => {
                    setStage(e.target.value as StageId);
                    window.__lovableEvents?.track?.("project.calculator_interaction", { action: "stage_changed", own_data: !isSample });
                  }}>
                    {STAGES.map((s) => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </select>
                </label>
              </>
            )}
            <Button
              variant="ghost"
              size="icon"
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className="h-8 w-8"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
          </div>
        </div>
        {!isMarketing ? (
          <nav aria-label="Screens" className="flex gap-1 overflow-x-auto border-t border-border px-2 py-1 md:hidden">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="shrink-0 rounded-md px-3 py-1.5 text-sm text-muted-foreground"
                activeProps={{ className: "bg-surface font-semibold !text-primary" }}
                activeOptions={{ exact: true }}
              >
                {n.label}
              </Link>
            ))}
          </nav>
        ) : null}
      </header>
      <div className="flex flex-1">
        {!isMarketing ? (
          <nav aria-label="Screens" className="no-print hidden w-56 shrink-0 border-r border-border bg-surface md:block">
            <ul className="sticky top-14 flex flex-col gap-1 p-3">
              {NAV.map((n) => (
                <li key={n.to}>
                  <Link
                    to={n.to}
                    className="block rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-background hover:text-foreground"
                    activeProps={{ className: "bg-background font-semibold !text-primary border-l-2 border-primary" }}
                    activeOptions={{ exact: true }}
                  >
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
        <div className="flex min-w-0 flex-1 flex-col">
          <main id="main" className="print-area mx-auto w-full max-w-6xl flex-1 px-4 py-6 md:px-8">
            {children}
          </main>
          <footer className="no-print border-t border-border px-4 py-4 text-xs text-muted-foreground md:px-8">
            {!isLanding ? <p>{DISCLAIMER} Benchmarks last updated: {fmtMonthYearLong(BENCHMARK_SOURCE.lastUpdated)}.</p> : null}
            <p className="mt-1">
              Made by Sheena Weinberg, founder of{" "}
              <a className="text-primary underline-offset-2 hover:underline" href="https://sharc.ai" target="_blank" rel="noreferrer">Sharc</a>
              . Your numbers stay in your browser.
            </p>
          </footer>
        </div>
      </div>
    </div>
  );
}

export function PageHeader({ title, intro }: { title: string; intro?: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      {intro ? <p className="mt-1 max-w-2xl text-muted-foreground">{intro}</p> : null}
    </div>
  );
}
