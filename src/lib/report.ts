/**
 * Builds every tile's value, benchmark position and one-line read.
 * Reads are deterministic templates; no AI generation.
 */
import { getBand, positionOf, stageLabel, type Band, type Position } from "./benchmarks";
import { DEF, type MetricId } from "./definitions";
import {
  addMonths,
  fmtDollarRatio,
  fmtInt,
  fmtMoney,
  fmtMonthYearLong,
  fmtMonths,
  fmtNum1,
  fmtPct,
  fmtRatio,
} from "./format";
import * as M from "./metrics";
import type { Dataset, MetricResult, StageId } from "./types";
import { crossesThreshold, THRESHOLDS } from "./thresholds";
import { validate, type Warning } from "./validation";

export interface Tile {
  id: MetricId;
  result: MetricResult;
  /** Formatted value, or "n/m" / display text. */
  value: string;
  band: Band | null;
  position: Position | null;
  read: string;
}

export interface Report {
  companyName: string;
  endMonth: string;
  startMonth: string;
  stage: StageId;
  stageLabel: string;
  showBenchmarks: boolean;
  tiles: Record<MetricId, Tile>;
  bridge: M.ArrBridge;
  mix: M.ResourceMix | null;
  ai: { total: number; product: number; operating: number };
  warnings: Warning[];
}

type Fmt = (v: number) => string;
const FMT: Record<MetricId, Fmt> = {
  endingArr: fmtMoney,
  arrGrowth: fmtPct,
  netNewArr: fmtMoney,
  mrr: fmtMoney,
  arrBridge: fmtMoney,
  logoChurn: fmtPct,
  grr: fmtPct,
  nrr: fmtPct,
  grossMargin: fmtPct,
  cac: fmtMoney,
  cacPayback: fmtMonths,
  magicNumber: fmtRatio,
  ltv: fmtMoney,
  ltvToCac: fmtRatio,
  netBurn: fmtMoney,
  burnMultiple: (v) => `${fmtRatio(v)}x`,
  runway: fmtMonths,
  ruleOf40: fmtPct,
  fcfMargin: fmtPct,
  opexPerNna: fmtDollarRatio,
  revenuePerEmployee: fmtMoney,
  arrPerEmployee: fmtMoney,
  gpPerEmployee: fmtMoney,
  peopleCostRatio: fmtPct,
  resourceMix: fmtPct,
  totalAiSpend: fmtMoney,
  aiCostRatio: fmtPct,
  aiMarginDrag: (v) => `${fmtNum1(v * 100)} pts`,
  gmExAi: fmtPct,
};
/** Format used inside sentences for the median. */
function fmtMedian(id: MetricId, v: number): string {
  if (id === "burnMultiple" || id === "magicNumber" || id === "ltvToCac") return `${fmtRatio(v)}x`;
  return FMT[id](v);
}

const pct1 = (f: number) => fmtNum1(f * 100);

/** Words for a value above or below the median, by metric direction. */
function compareWords(id: MetricId, band: Band): [string, string] {
  if (!band.lowerIsBetter) return ["above", "below"];
  if (id === "cacPayback") return ["longer than", "shorter than"];
  return ["higher than", "lower than"];
}

export function positionPhrase(
  id: MetricId,
  pos: Position,
  band: Band,
  stage: StageId,
  value: number,
): string {
  const s = band.allStages ? null : stageLabel(stage);
  const m = fmtMedian(id, band.median);
  const median = s ? `the ${s} median of ${m}` : `the all-stage median of ${m}`;
  switch (pos) {
    case "top":
      return s ? `top quartile for ${s} companies` : "top quartile across all stages";
    case "aboveMedian":
    case "belowMedian": {
      // Compare the value with the median literally so the sentence never contradicts its numbers.
      if (value === band.median) return `in line with ${median}`;
      const [over, under] = compareWords(id, band);
      return `${value > band.median ? over : under} ${median}`;
    }
    case "bottom":
      return s ? `bottom quartile for ${s} companies` : "bottom quartile across all stages";
  }
}

export function buildReport(
  ds: Dataset,
  end: number,
  stage: StageId,
  showBenchmarks: boolean,
): Report {
  const rows = ds.rows;
  const { start, months } = M.t12mWindow(end);
  const bridge = M.arrBridge(rows, start, end);
  const mix = M.resourceMix(rows, end);
  const ai = M.totalAiSpend(rows, end);

  const results: Record<MetricId, MetricResult> = {
    endingArr: { value: M.endingArr(rows, end) },
    arrGrowth: M.arrGrowth(rows, end),
    netNewArr: {
      value: M.netNewArr(rows, start, end),
      ...(months < 12 ? { note: `${months}-month` } : {}),
    },
    mrr: M.mrr(rows, end),
    arrBridge: { value: bridge.end, ...(months < 12 ? { note: `${months}-month` } : {}) },
    logoChurn: M.logoChurn(rows, end),
    grr: M.grr(rows, end),
    nrr: M.nrr(rows, end),
    grossMargin: M.grossMargin(rows, end),
    cac: M.cac(rows, end),
    cacPayback: M.cacPayback(rows, end),
    magicNumber: M.magicNumber(rows, end),
    ltv: M.ltv(rows, end),
    ltvToCac: M.ltvToCac(rows, end),
    netBurn: M.netBurn(rows, end),
    burnMultiple: M.burnMultiple(rows, end),
    runway: M.runway(rows, end),
    ruleOf40: M.ruleOf40(rows, end),
    fcfMargin: M.fcfMargin(rows, end),
    opexPerNna: M.opexPerNetNewArr(rows, end),
    revenuePerEmployee: M.revenuePerEmployee(rows, end),
    arrPerEmployee: M.arrPerEmployee(rows, end),
    gpPerEmployee: M.grossProfitPerEmployee(rows, end),
    peopleCostRatio: M.peopleCostRatio(rows, end),
    resourceMix: mix
      ? {
          value: Math.max(...Object.values(mix.share)),
          ...(months < 12 ? { note: `${months}-month` } : {}),
        }
      : { value: null, reason: "No spend entered." },
    totalAiSpend: { value: ai.total, ...(months < 12 ? { note: `${months}-month` } : {}) },
    aiCostRatio: M.aiCostRatio(rows, end),
    aiMarginDrag: M.aiMarginDrag(rows, end),
    gmExAi: M.grossMarginExAi(rows, end),
  };

  const tiles = {} as Record<MetricId, Tile>;
  for (const id of Object.keys(results) as MetricId[]) {
    const result = results[id];
    const def = DEF[id];
    const band = showBenchmarks && def.benchmark ? getBand(def.benchmark, stage) : null;
    const position = band && result.value !== null ? positionOf(result.value, band) : null;
    const value = result.value === null ? (result.display ?? "n/m") : FMT[id](result.value);
    tiles[id] = { id, result, value, band, position, read: "" };
  }

  const pos = (id: MetricId): string | null => {
    const t = tiles[id];
    return t.position && t.band
      ? positionPhrase(id, t.position, t.band, stage, t.result.value as number)
      : null;
  };
  /** "{base}, {position}." or "{base}." when no benchmark is shown. */
  const withPos = (base: string, id: MetricId, sep = ", ") => {
    const p = pos(id);
    return p ? `${base}${sep}${p}.` : `${base}.`;
  };
  const v = (id: MetricId) => results[id].value;
  const nmRead = (id: MetricId) =>
    `${DEF[id].label} is not meaningful: ${results[id].reason ?? "not enough data"}`;
  const reads: Partial<Record<MetricId, () => string>> = {};

  // Growth
  reads.endingArr = () => {
    const gross = bridge.newArr + bridge.expansion;
    const nna = v("netNewArr") ?? 0;
    const base = `ARR is ${fmtMoney(v("endingArr") ?? 0)}, ${nna >= 0 ? "up" : "down"} ${fmtMoney(Math.abs(nna))} this period.`;
    if (gross <= 0) return base;
    return `${base} New customers drove ${fmtPct(bridge.newArr / gross)} of gross additions and expansion drove ${fmtPct(bridge.expansion / gross)}.`;
  };
  reads.arrGrowth = () =>
    withPos(`ARR grew ${pct1(v("arrGrowth") ?? 0)}% year over year`, "arrGrowth");
  reads.arrBridge = () =>
    `ARR moved from ${fmtMoney(bridge.begin)} to ${fmtMoney(bridge.end)}: +${fmtMoney(bridge.newArr)} new, +${fmtMoney(bridge.expansion)} expansion, -${fmtMoney(bridge.contraction)} contraction, -${fmtMoney(bridge.churn)} churn.`;
  reads.netNewArr = () => {
    const gross = bridge.newArr + bridge.expansion;
    const base = `Net new ARR was ${fmtMoney(v("netNewArr") ?? 0)}.`;
    if (gross <= 0) return base;
    return `${base} For every $1 of gross new ARR, ${fmtDollarRatio((bridge.contraction + bridge.churn) / gross)} went back out through contraction and churn.`;
  };
  reads.mrr = () => `MRR is ${fmtMoney(v("mrr") ?? 0)}.`;

  // Retention
  reads.logoChurn = () => {
    const { start: s, months } = M.t12mWindow(end);
    let churned = 0;
    for (let i = s; i <= end; i++) churned += rows[i]?.churnedCustomers ?? 0;
    const period =
      months < 12
        ? `Annualized logo churn is ${pct1(v("logoChurn") ?? 0)}% over ${months} months`
        : `${pct1(v("logoChurn") ?? 0)}% of customers gave notice over the last 12 months`;
    return withPos(`${period}, about ${fmtInt(churned / months)} a month`, "logoChurn", "; ");
  };
  reads.grr = () => {
    const x = v("grr") ?? 0;
    let out = withPos(`You keep ${pct1(x)}% of starting ARR before expansion`, "grr");
    const t = tiles.grr;
    if (t.band && t.position) {
      if (x < t.band.median) {
        const loss = M.retentionLoss(rows, end);
        out += ` Contraction and churn cost ${fmtMoney(loss)}; that is the first lever.`;
      } else out += " The base is holding; expansion is the next lever.";
    }
    if (!t.band && crossesThreshold("grr", x))
      out += " Contraction and churn are the first levers to review.";
    return out;
  };
  reads.nrr = () => {
    const x = (v("nrr") ?? 0) * 100;
    return x >= THRESHOLDS.nrr.limit * 100
      ? `NRR is ${fmtNum1(x)}%. Existing customers grow the base by ${fmtNum1(x - 100)} points before any new customer.`
      : `NRR is ${fmtNum1(x)}%. New customers must first replace ${fmtNum1(100 - x)} points lost from the existing base.`;
  };

  // Unit economics
  reads.grossMargin = () => {
    const q = Math.max(0, end - 2);
    let rev = 0,
      aiCost = 0;
    for (let i = q; i <= end; i++) {
      rev += rows[i]?.revenue ?? 0;
      aiCost += rows[i]?.productAiCost ?? 0;
    }
    return `${withPos(`Gross margin is ${pct1(v("grossMargin") ?? 0)}%`, "grossMargin")} Product AI cost accounts for ${fmtNum1(rev > 0 ? (aiCost / rev) * 100 : 0)} points.`;
  };
  reads.cac = () =>
    withPos(
      `Winning one new customer costs ${fmtMoney(v("cac") ?? 0)} in sales and marketing`,
      "cac",
    );
  reads.cacPayback = () => {
    const p = v("cacPayback") ?? 0;
    // Payback scales with S&M and inversely with gross margin.
    const viaGm = p - p / 1.1; // gross margin 10% higher
    const viaSm = p - p * 0.9; // S&M 10% more efficient
    const lever = viaGm > viaSm ? "gross margin" : "S&M efficiency";
    return `${withPos(`Payback is ${fmtNum1(p)} months`, "cacPayback")} The bigger lever is ${lever}: a 10% improvement there shortens payback by ${fmtNum1(Math.max(viaGm, viaSm))} months.`;
  };
  reads.magicNumber = () => {
    const x = v("magicNumber") ?? 0;
    const tail =
      x >= THRESHOLDS.magicNumber.limit
        ? "Efficient enough to add go-to-market spend."
        : x >= THRESHOLDS.magicNumber.severe
          ? "Tighten conversion before adding spend."
          : "Fix efficiency before adding spend.";
    return `Each $1 of S&M last quarter produced ${fmtDollarRatio(x)} of net new ARR. ${tail}`;
  };
  reads.ltv = () => {
    const churn = v("logoChurn") ?? 0;
    return `A typical customer returns ${fmtMoney(v("ltv") ?? 0)} in gross profit over an expected life of ${fmtNum1(churn > 0 ? 1 / churn : 0)} years.`;
  };
  reads.ltvToCac = () => {
    const x = v("ltvToCac") ?? 0;
    return `Each $1 of acquisition cost returns ${fmtDollarRatio(x)} in lifetime gross profit. ${x >= THRESHOLDS.ltvToCac.limit ? "Above the 3x rule of thumb." : "Below the 3x rule of thumb; payback and churn are where to look."}`;
  };

  // Efficiency and cash
  reads.netBurn = () => {
    const months = Math.min(12, end);
    const x = v("netBurn") ?? 0;
    return `The company used ${fmtMoney(x)} of cash this period, ${fmtMoney(months > 0 ? x / months : 0)} a month on average.`;
  };
  reads.burnMultiple = () =>
    withPos(
      `You burn ${fmtDollarRatio(v("burnMultiple") ?? 0)} for each $1 of net new ARR`,
      "burnMultiple",
      ": ",
    );
  reads.runway = () => {
    const x = v("runway") ?? 0;
    const through = fmtMonthYearLong(addMonths(rows[end]?.month ?? "2000-01", x));
    const tail = crossesThreshold("runway", x)
      ? "Start the next raise or a reduced-burn plan now; raises take 6 months or more."
      : x <= THRESHOLDS.runway.planning
        ? "Plan the next raise within two quarters."
        : "Room to invest.";
    return `${fmtNum1(x)} months of cash at the last three months' burn, through ${through}. ${tail}`;
  };
  reads.ruleOf40 = () => {
    const x = (v("ruleOf40") ?? 0) * 100;
    const g = (v("arrGrowth") ?? 0) * 100;
    const f = (v("fcfMargin") ?? 0) * 100;
    let out = withPos(
      `Growth of ${fmtNum1(g)}% plus FCF margin of ${fmtNum1(f)}% equals ${fmtNum1(x)}%`,
      "ruleOf40",
    );
    if (crossesThreshold("ruleOf40", v("ruleOf40")))
      out += ` Closing the gap takes ${fmtNum1(THRESHOLDS.ruleOf40.limit * 100 - x)} points from faster growth, better margin, or both.`;
    return out;
  };
  reads.fcfMargin = () => {
    const x = v("fcfMargin") ?? 0;
    return `For every $1 of revenue, the company ${x >= 0 ? "generates" : "uses"} ${fmtDollarRatio(Math.abs(x))} of free cash flow.`;
  };
  reads.opexPerNna = () =>
    withPos(
      `Adding $1 of ARR takes ${fmtDollarRatio(v("opexPerNna") ?? 0)} of operating spend`,
      "opexPerNna",
    );

  // Productivity, resource mix, and AI
  reads.revenuePerEmployee = () =>
    withPos(
      `Each employee supports ${fmtMoney(v("revenuePerEmployee") ?? 0)} of annual revenue`,
      "revenuePerEmployee",
    );
  reads.arrPerEmployee = () =>
    withPos(
      `Each employee supports ${fmtMoney(v("arrPerEmployee") ?? 0)} of ARR`,
      "arrPerEmployee",
    );
  reads.gpPerEmployee = () =>
    `Each employee supports ${fmtMoney(v("gpPerEmployee") ?? 0)} of annual gross profit.`;
  reads.peopleCostRatio = () =>
    `Fully loaded payroll equals ${pct1(v("peopleCostRatio") ?? 0)}% of revenue.`;
  reads.resourceMix = () => {
    if (!mix) return "No spend entered.";
    const top = (Object.entries(mix.share) as [M.ResourceClass, number][]).reduce((a, b) =>
      b[1] > a[1] ? b : a,
    );
    return `${top[0]} is the largest share of spend at ${pct1(top[1])}%. AI is ${pct1(mix.share.AI)}% and outsourced work is ${pct1(mix.share.Outsourced)}%.`;
  };
  reads.totalAiSpend = () =>
    `AI costs ${fmtMoney(ai.total)} this period: ${fmtMoney(ai.product)} in the product and ${fmtMoney(ai.operating)} in operations.`;
  reads.aiCostRatio = () => `AI spend equals ${pct1(v("aiCostRatio") ?? 0)}% of revenue.`;
  reads.aiMarginDrag = () =>
    `Product AI cost takes ${fmtNum1((v("aiMarginDrag") ?? 0) * 100)} points of gross margin; ex-AI gross margin is ${pct1(v("gmExAi") ?? 0)}%.`;
  reads.gmExAi = () =>
    `Before product AI cost, gross margin is ${pct1(v("gmExAi") ?? 0)}%, the figure to compare with classic SaaS.`;

  for (const id of Object.keys(tiles) as MetricId[]) {
    const fn = reads[id];
    const r = results[id];
    if (r.value === null)
      tiles[id].read = r.display ? `${r.display}: ${r.reason ?? ""}` : nmRead(id);
    else tiles[id].read = fn ? fn() : "";
  }

  return {
    companyName: ds.companyName,
    endMonth: rows[end]?.month ?? "",
    startMonth: rows[start]?.month ?? "",
    stage,
    stageLabel: stageLabel(stage),
    showBenchmarks,
    tiles,
    bridge,
    mix,
    ai,
    warnings: validate(rows),
  };
}
