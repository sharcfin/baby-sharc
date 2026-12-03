import { track } from "@/lib/analytics";
import { Link, useLocation } from "@tanstack/react-router";
import { ArrowRight, Moon, Sun } from "lucide-react";
import type { ReactNode } from "react";
import iconAsset from "@/assets/baby-sharc-icon.png.asset.json";
import { APP_NAME } from "@/lib/brand";
import { Button } from "@/components/ui/button";
import { STAGES } from "@/lib/benchmarks";
import { benchmarkDisclaimer } from "@/lib/boardSummary";
import { fmtMonthLabel } from "@/lib/format";
import { SHOW_BENCHMARKS } from "@/lib/config";
import { POSITIONING } from "@/lib/positioning";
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
const MARKETING_PATHS = new Set<string>(["/", "/about", "/how-it-was-built", "/how-i-built-it"]);

/** Uploaded shark brand mark. */
export function SharkMark({ size = 32 }: { size?: number }) {
  return (
    <img
      src={iconAsset.url}
      width={size}
      height={size}
      alt=""
      aria-hidden="true"
      className="shrink-0 object-contain"
    />
  );
}

/** The company whose numbers are on screen: the chosen example or the uploaded one. */
export function CompanyName({ className = "" }: { className?: string }) {
  const { dataset } = useAppState();
  return (
    <p className={`flex min-w-0 max-w-full items-center gap-2 ${className}`}>
      <span className="shrink-0 text-xs uppercase tracking-[0.02em] text-muted-foreground">
        Company
      </span>
      <span
        className="min-w-0 max-w-56 truncate rounded-md border border-border bg-surface px-2 py-0.5 text-sm font-semibold"
        title={dataset.companyName}
      >
        {dataset.companyName}
      </span>
    </p>
  );
}

const selectCls =
  "h-9 min-w-0 w-full rounded-md border border-border bg-background px-2 text-sm text-foreground tabular sm:w-auto";

export function AppShell({ children }: { children: ReactNode }) {
  const { dataset, isSample, endIndex, setEndIndex, stage, setStage, theme, toggleTheme } =
    useAppState();
  const { pathname } = useLocation();
  const isMarketing = MARKETING_PATHS.has(pathname);
  const isLanding = pathname === "/";
  const isBuildMethod = pathname === "/how-it-was-built";

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-background focus:p-2"
      >
        Skip to content
      </a>
      <header className="no-print sticky top-0 z-30 border-b border-border bg-background">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 px-4 py-3 lg:flex lg:flex-wrap lg:px-6 lg:py-2">
          <Link
            to="/"
            aria-label={isBuildMethod ? "Calculator home" : APP_NAME}
            className="flex min-w-0 items-center gap-2"
          >
            {isBuildMethod ? (
              <span className="text-sm font-semibold">Calculator</span>
            ) : (
              <>
                <SharkMark />
                <span className="min-w-0 max-w-64">
                  <span className="block text-sm font-semibold">Sheena's</span>
                  <span className="block text-xs leading-snug text-muted-foreground">
                    SaaS + AI Efficiency Calculator
                  </span>
                </span>
              </>
            )}
          </Link>
          <Button
            variant="ghost"
            size="icon"
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="h-9 w-9 shrink-0 lg:order-3"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <div className="col-span-2 grid min-w-0 grid-cols-1 items-end gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-3 lg:order-2 lg:ml-auto">
            {isLanding ? null : isMarketing ? (
              <Button asChild className="shadow-none">
                <Link to="/overview">
                  Open calculator
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            ) : (
              <>
                <span
                  className="min-w-0 truncate text-sm font-semibold sm:max-w-40"
                  title={dataset.companyName}
                >
                  {dataset.companyName}
                </span>
                <label className="flex min-w-0 flex-col gap-1 text-xs text-muted-foreground sm:flex-row sm:items-center">
                  Period
                  <select
                    aria-label="Period end month"
                    className={selectCls}
                    value={endIndex}
                    onChange={(e) => {
                      setEndIndex(Number(e.target.value));
                      track("project.calculator_interaction", {
                        action: "period_changed",
                        own_data: !isSample,
                      });
                    }}
                  >
                    {dataset.rows.map((r, i) => (
                      <option key={r.month} value={i}>
                        T12M to {fmtMonthLabel(r.month)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex min-w-0 flex-col gap-1 text-xs text-muted-foreground sm:flex-row sm:items-center">
                  ARR stage
                  <select
                    aria-label="ARR stage"
                    className={selectCls}
                    value={stage}
                    onChange={(e) => {
                      setStage(e.target.value as StageId);
                      track("project.calculator_interaction", {
                        action: "stage_changed",
                        own_data: !isSample,
                      });
                    }}
                  >
                    {STAGES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </label>
              </>
            )}
            {isMarketing ? (
              <Link
                to="/how-it-was-built"
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                How it was built
              </Link>
            ) : null}
          </div>
        </div>
        {!isMarketing ? (
          <nav
            aria-label="Screens"
            className="flex min-w-0 gap-1 overflow-x-auto border-t border-border px-2 py-1 lg:hidden"
          >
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
          <nav
            aria-label="Screens"
            className="no-print hidden w-48 shrink-0 border-r border-border bg-surface lg:block xl:w-56"
          >
            <ul className="sticky top-14 flex flex-col gap-1 p-3">
              {NAV.map((n) => (
                <li key={n.to}>
                  <Link
                    to={n.to}
                    className="block rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-background hover:text-foreground"
                    activeProps={{
                      className:
                        "bg-background font-semibold !text-primary border-l-2 border-primary",
                    }}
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
          <main
            id="main"
            className="print-area mx-auto min-w-0 w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 xl:px-8"
          >
            {children}
          </main>
          <footer className="no-print border-t border-border px-4 py-4 text-xs text-muted-foreground md:px-8">
            {!isBuildMethod ? <p className="mb-1">{POSITIONING.footer}</p> : null}
            <p className="mb-1">{POSITIONING.usOnly}</p>
            {!isLanding && !isBuildMethod ? <p>{benchmarkDisclaimer(SHOW_BENCHMARKS)}</p> : null}
            <p className="mt-1 flex flex-wrap items-center gap-2">
              <Link
                to="/privacy"
                className="underline decoration-border underline-offset-4 hover:text-foreground"
              >
                Privacy
              </Link>
              <span aria-hidden="true">·</span>
              <Link
                to="/how-it-was-built"
                className="underline decoration-border underline-offset-4 hover:text-foreground"
              >
                How it was built
              </Link>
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
      <div className="grid min-w-0 grid-cols-1 items-center gap-x-4 gap-y-3 sm:grid-cols-[minmax(0,1fr)_auto]">
        <h1 className="min-w-0 text-2xl font-semibold leading-tight">{title}</h1>
        <CompanyName />
      </div>
      {intro ? <p className="mt-1 max-w-2xl text-muted-foreground">{intro}</p> : null}
    </div>
  );
}
