/** Board summary: deterministic MD&A-style narrative assembled from the tile reads. */
import { BENCHMARK_SOURCE, type Position } from "./benchmarks";
import { DEF, type MetricId } from "./definitions";
import { fmtMonthLabel } from "./format";
import type { Report } from "./report";
import { POSITIONING, sharcUpgradeMarkdown } from "./positioning";

export interface BoardSection {
  title: string;
  lines: string[];
}
export interface BoardSummary {
  title: string;
  subtitle: string;
  sections: BoardSection[];
  watchItems: string[];
  footer: string[];
}

const RANK: Record<Position, number> = { top: 3, aboveMedian: 2, belowMedian: 1, bottom: 0 };
export const DISCLAIMER = "For educational and benchmarking purposes; not financial or investment advice.";
export const METHOD_NOTE = "Retention uses a T12M approximation; Framework metrics have no public benchmark.";

export function buildBoardSummary(r: Report, preparedDate: string): BoardSummary {
  const read = (id: MetricId) => r.tiles[id].read;
  const fw = (id: MetricId) => `${read(id)} (Framework)`;
  const benchmarked = (Object.keys(r.tiles) as MetricId[]).filter((id) => r.tiles[id].position !== null);

  const highlights = [read("endingArr"), read("arrGrowth"), read("nrr")];
  if (benchmarked.length > 0) {
    const sorted = [...benchmarked].sort((a, b) => RANK[r.tiles[b].position!] - RANK[r.tiles[a].position!]);
    const best = sorted[0]!;
    const worst = sorted[sorted.length - 1]!;
    highlights.push(`Strongest benchmark position: ${DEF[best].label} at ${r.tiles[best].value}.`);
    if (worst !== best) highlights.push(`Weakest benchmark position: ${DEF[worst].label} at ${r.tiles[worst].value}.`);
  }

  const watch: string[] = [];
  for (const id of benchmarked) {
    if (r.tiles[id].position === "bottom") watch.push(`${DEF[id].label} is in the bottom quartile at ${r.tiles[id].value}.`);
  }
  const t = r.tiles;
  if (t.runway.result.value !== null && t.runway.result.value < 18) watch.push(`Runway is under 18 months at ${t.runway.value}.`);
  if (t.burnMultiple.result.value !== null && t.burnMultiple.result.value > 2) watch.push(`Burn multiple is over 2x at ${t.burnMultiple.value}.`);
  if (t.grr.result.value !== null && t.grr.result.value < 0.85) watch.push(`GRR is under 85% at ${t.grr.value}.`);
  if (t.nrr.result.value !== null && t.nrr.result.value < 1) watch.push(`NRR is under 100% at ${t.nrr.value}.`);
  if (r.warnings.length > 0) watch.push(`Inputs have ${r.warnings.length} reconciliation warning${r.warnings.length === 1 ? "" : "s"}; see the Inputs screen.`);

  return {
    title: `${r.companyName}: Board summary`,
    subtitle: `Period: ${fmtMonthLabel(r.startMonth)} to ${fmtMonthLabel(r.endMonth)} · ARR stage: ${r.stageLabel}. Prepared ${preparedDate} with the SaaS + AI Efficiency Calculator; benchmarks: ${r.showBenchmarks ? `${BENCHMARK_SOURCE.short}` : "hidden"}.`,
    sections: [
      { title: "Highlights", lines: highlights },
      { title: "Growth", lines: [read("arrBridge"), read("netNewArr")] },
      { title: "Retention", lines: [read("grr"), read("nrr"), read("logoChurn")] },
      { title: "Unit economics", lines: [read("grossMargin"), read("cacPayback"), read("magicNumber"), read("ltvToCac")] },
      { title: "Efficiency and cash", lines: [read("burnMultiple"), read("runway"), read("ruleOf40")] },
      { title: "Resource mix and AI", lines: [fw("resourceMix"), fw("aiCostRatio"), fw("aiMarginDrag")] },
    ],
    watchItems: watch.length > 0 ? watch : ["No watch items this period."],
    footer: [POSITIONING.footer, DISCLAIMER, METHOD_NOTE],
  };
}

export function boardSummaryMarkdown(s: BoardSummary, outlook: string): string {
  const out: string[] = [`# ${s.title}`, "", s.subtitle, ""];
  for (const sec of s.sections) {
    out.push(`## ${sec.title}`, "");
    for (const l of sec.lines) out.push(`- ${l}`);
    out.push("");
  }
  out.push("## Watch items", "");
  for (const w of s.watchItems) out.push(`- ${w}`);
  out.push("", "## Management outlook", "", outlook.trim() === "" ? "_To be written by management._" : outlook.trim(), "", sharcUpgradeMarkdown(), "---", "");
  for (const f of s.footer) out.push(`_${f}_`, "");
  return out.join("\n");
}
