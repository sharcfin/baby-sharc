import { Link } from "@tanstack/react-router";
import { Info } from "lucide-react";
import { BENCHMARK_SOURCE, type Band, type Position } from "@/lib/benchmarks";
import { DEF, type MetricId } from "@/lib/definitions";
import type { Tile } from "@/lib/report";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const POS_COLOR: Record<Position, string> = {
  top: "bg-pos-top",
  aboveMedian: "bg-pos-above",
  belowMedian: "bg-pos-below",
  bottom: "bg-pos-bottom",
};
const POS_LABEL: Record<Position, string> = {
  top: "Top quartile",
  aboveMedian: "Better than median",
  belowMedian: "Worse than median",
  bottom: "Bottom quartile",
};

export function BenchmarkBand({
  band,
  value,
  position,
}: {
  band: Band;
  value: number;
  position: Position;
}) {
  // Scale: stretch a bit past p25..p75 so the dot can sit outside the band.
  // Without a p25 the shaded range runs from the median to p75.
  const low = band.p25 ?? band.median;
  const lo = Math.min(low, value);
  const hi = Math.max(band.p75, value);
  const pad = (hi - lo) * 0.1 || 1;
  const min = lo - pad;
  const max = hi + pad;
  const x = (v: number) => {
    const p = ((v - min) / (max - min)) * 100;
    return band.lowerIsBetter ? 100 - p : p;
  };
  const left = Math.min(x(low), x(band.p75));
  const right = Math.max(x(low), x(band.p75));
  return (
    <div className="mt-3">
      <div className="relative h-4" aria-hidden>
        <div
          className="absolute top-1.5 h-1 rounded-full bg-pos-above/60"
          style={{ left: `${left}%`, width: `${right - left}%` }}
        />
        {[band.p25, band.median, band.p75].map((t, i) =>
          t === null ? null : (
            <div
              key={i}
              className="absolute top-0.5 h-3 w-px bg-muted-foreground"
              style={{ left: `${x(t)}%` }}
            />
          ),
        )}
        <div
          className={cn(
            "absolute top-0 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-background",
            POS_COLOR[position],
          )}
          style={{ left: `${x(value)}%` }}
        />
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        <span className="font-medium text-foreground">{POS_LABEL[position]}</span>
        {band.allStages ? " · All stages" : ""}
      </p>
    </div>
  );
}

export function MetricTile({
  tile,
  id,
  extraNote,
}: {
  tile: Tile;
  id: MetricId;
  extraNote?: string;
}) {
  const def = DEF[id];
  const nm = tile.result.value === null;
  const note = tile.result.note ?? extraNote;
  return (
    <article
      className="flex min-w-0 flex-col rounded-lg border border-border bg-surface p-4"
      aria-label={def.label}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
        <h3 className="min-w-0 text-[13px] font-medium uppercase text-muted-foreground">
          {def.label}
        </h3>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Formula for ${def.label}`}
              className="h-4 w-4 shrink-0 rounded p-0 text-muted-foreground hover:text-foreground"
            >
              <Info className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent className="max-w-xs bg-foreground text-background">
            <p className="font-medium">Formula</p>
            <p>{def.formula}</p>
            <p className="mt-1 opacity-80">Period: {def.period}</p>
          </TooltipContent>
        </Tooltip>
      </div>
      <div className="mt-2 flex min-w-0 flex-col items-start gap-1">
        {nm ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="link"
                className={cn(
                  "h-auto max-w-full whitespace-normal break-words p-0 text-left text-foreground underline decoration-dotted underline-offset-4",
                  tile.result.display
                    ? "text-xl font-semibold leading-tight"
                    : "tabular text-[28px] font-semibold leading-tight",
                )}
              >
                {tile.value}
              </Button>
            </TooltipTrigger>
            <TooltipContent className="max-w-xs bg-foreground text-background">
              {tile.result.reason}
            </TooltipContent>
          </Tooltip>
        ) : (
          <span className="tabular max-w-full break-words text-[28px] font-semibold leading-tight">
            {tile.value}
          </span>
        )}
        {note && !nm ? <span className="text-xs text-muted-foreground">{note}</span> : null}
      </div>
      {tile.band && tile.position && tile.result.value !== null ? (
        <BenchmarkBand band={tile.band} value={tile.result.value} position={tile.position} />
      ) : null}
      <p className="mt-3 flex-1 break-words text-sm leading-relaxed">{tile.read}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        {def.framework ? (
          <Link
            to="/glossary"
            hash="framework"
            className="rounded border border-border px-1.5 py-0.5 hover:text-foreground"
          >
            Framework
          </Link>
        ) : tile.band ? (
          <>
            <span className="rounded border border-border px-1.5 py-0.5">Benchmarked</span>
            <a
              href={BENCHMARK_SOURCE.url}
              target="_blank"
              rel="noreferrer"
              className="text-primary hover:underline"
            >
              {BENCHMARK_SOURCE.short}
            </a>
          </>
        ) : def.benchmark && !tile.band ? (
          <span>Peer benchmarks coming soon.</span>
        ) : null}
      </div>
    </article>
  );
}

export function TileGrid({ children }: { children: React.ReactNode }) {
  return <div className="metric-grid">{children}</div>;
}

export function ChartPanel({
  title,
  summary,
  children,
}: {
  title: string;
  summary: string;
  children: React.ReactNode;
}) {
  return (
    <section className="min-w-0 rounded-lg border border-border bg-surface p-4" aria-label={title}>
      <h2 className="text-[13px] font-medium uppercase tracking-[0.02em] text-muted-foreground">
        {title}
      </h2>
      <div className="mt-3 overflow-x-auto" tabIndex={0} role="group" aria-label={`${title} chart`}>
        <div className="h-64 min-w-[32rem] sm:h-72">{children}</div>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{summary}</p>
    </section>
  );
}
