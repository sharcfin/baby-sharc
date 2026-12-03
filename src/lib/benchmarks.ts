import raw from "@/data/benchmarks.json";
import type { StageId } from "./types";

export type BenchmarkKey = keyof typeof raw.metrics;
export interface Band {
  /** Null when the source does not give a reliable lower quartile. */
  p25: number | null;
  median: number;
  p75: number;
  lowerIsBetter: boolean;
  /** "All stages" when the figure is the total population. */
  allStages: boolean;
}
export type Position = "top" | "aboveMedian" | "belowMedian" | "bottom";

export const BENCHMARK_SOURCE = raw.source;
export const STAGES = raw.stages as { id: StageId; label: string }[];

export function stageLabel(id: StageId): string {
  return STAGES.find((s) => s.id === id)?.label ?? id;
}
/** Stage band for an ARR figure. */
export function stageForArr(arr: number): StageId {
  if (arr < 5e6) return "lt5";
  if (arr < 20e6) return "5to20";
  if (arr < 50e6) return "20to50";
  if (arr < 100e6) return "50to100";
  return "gt100";
}

interface RawMetric {
  unit: string;
  lowerIsBetter?: boolean;
  all_bands?: (number | null)[];
  bands?: Partial<Record<StageId, (number | null)[] | null>>;
}
function scale(unit: string): number {
  if (unit === "pct") return 0.01;
  if (unit === "usdK") return 1000;
  return 1;
}
/** Band for a metric at a stage, in engine units (fractions, dollars). Falls back to total population. */
export function getBand(key: BenchmarkKey, stage: StageId): Band | null {
  const m = raw.metrics[key] as RawMetric;
  // p25 may be null (unreadable in the source); median and p75 are required.
  const complete = (v: (number | null)[] | null | undefined): v is (number | null)[] =>
    !!v && v.length === 3 && typeof v[1] === "number" && typeof v[2] === "number";
  const stagedVals = m.bands?.[stage];
  const staged = complete(stagedVals) ? stagedVals : null;
  const vals = staged ?? m.all_bands;
  // Placeholder figures (null) mean no band: the repo holds no licensed values until permission arrives.
  if (!complete(vals)) return null;
  const s = scale(m.unit);
  const [a, b, c] = vals as [number | null, number, number];
  return {
    p25: a === null ? null : a * s,
    median: b * s,
    p75: c * s,
    lowerIsBetter: m.lowerIsBetter === true,
    allStages: !staged,
  };
}
/**
 * Where a value falls in a band. Bands are numeric quartiles (p25 < median < p75).
 * For lower-is-better metrics the direction flips: below p25 is the top quartile.
 * Without a p25, the quartile beyond the median on that side cannot be named, so it stays a median position.
 */
export function positionOf(value: number, band: Band): Position {
  if (band.lowerIsBetter) {
    if (band.p25 !== null && value < band.p25) return "top";
    if (value <= band.median) return "aboveMedian";
    if (value <= band.p75) return "belowMedian";
    return "bottom";
  }
  if (value > band.p75) return "top";
  if (value >= band.median) return "aboveMedian";
  if (band.p25 === null || value >= band.p25) return "belowMedian";
  return "bottom";
}
