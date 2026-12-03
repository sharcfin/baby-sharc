import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { fmtMoney, fmtMonthLabel, fmtPct } from "@/lib/format";
import type { ArrBridge } from "@/lib/metrics";

const C = {
  blue: "var(--primary)",
  orange: "var(--pos-bottom)",
  text: "var(--foreground)",
  muted: "var(--muted-foreground)",
  grid: "var(--border)",
  above: "var(--pos-above)",
  below: "var(--pos-below)",
};
const axis = { stroke: C.muted, fontSize: 12, tickLine: false, axisLine: false } as const;
const tooltipStyle = {
  contentStyle: {
    background: "var(--background)",
    border: "1px solid var(--border)",
    borderRadius: 8,
    fontSize: 12,
  },
};
const money = (v: unknown) => fmtMoney(Number(v));

/** Waterfall built from stacked bars: an invisible base plus the visible step. */
export function ArrWaterfall({ bridge }: { bridge: ArrBridge }) {
  let level = bridge.begin;
  const steps = [
    { name: "Beginning", base: 0, value: bridge.begin, kind: "total" },
    { name: "New", base: level, value: bridge.newArr, kind: "add" },
  ];
  level += bridge.newArr;
  steps.push({ name: "Expansion", base: level, value: bridge.expansion, kind: "add" });
  level += bridge.expansion;
  level -= bridge.contraction;
  steps.push({ name: "Contraction", base: level, value: bridge.contraction, kind: "sub" });
  level -= bridge.churn;
  steps.push({ name: "Churn", base: level, value: bridge.churn, kind: "sub" });
  steps.push({ name: "Ending", base: 0, value: bridge.end, kind: "total" });
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={steps} margin={{ top: 24, right: 8, left: 8, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={C.grid} />
        <XAxis dataKey="name" {...axis} />
        <YAxis {...axis} tickFormatter={money} width={64} />
        <Tooltip
          {...tooltipStyle}
          formatter={(v, n) => (n === "base" ? [null, null] : [money(v), "ARR"])}
        />
        <Bar dataKey="base" stackId="w" fill="transparent" isAnimationActive={false} />
        <Bar dataKey="value" stackId="w" isAnimationActive={false}>
          {steps.map((s) => (
            <Cell
              key={s.name}
              fill={s.kind === "add" ? C.blue : s.kind === "sub" ? C.orange : C.text}
            />
          ))}
          <LabelList dataKey="value" position="top" formatter={money} fill={C.text} fontSize={12} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function ArrLine({ data }: { data: { month: string; arr: number }[] }) {
  const last = data.length - 1;
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 16, right: 48, left: 8, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={C.grid} />
        <XAxis dataKey="month" tickFormatter={fmtMonthLabel} {...axis} />
        <YAxis {...axis} tickFormatter={money} width={64} />
        <Tooltip
          {...tooltipStyle}
          labelFormatter={(l) => fmtMonthLabel(String(l))}
          formatter={(v) => [money(v), "Ending ARR"]}
        />
        <Line
          type="monotone"
          dataKey="arr"
          stroke={C.blue}
          strokeWidth={2}
          dot={false}
          isAnimationActive={false}
        >
          <LabelList
            dataKey="arr"
            content={(p) => {
              const { x, y, index, value } = p as {
                x: number;
                y: number;
                index: number;
                value: number;
              };
              return index === last ? (
                <text x={x + 6} y={y + 4} fill={C.text} fontSize={12}>
                  {money(value)}
                </text>
              ) : null;
            }}
          />
        </Line>
      </LineChart>
    </ResponsiveContainer>
  );
}

export function NnaBars({
  data,
}: {
  data: { month: string; New: number; Expansion: number; Contraction: number; Churn: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} stackOffset="sign" margin={{ top: 16, right: 8, left: 8, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={C.grid} />
        <XAxis dataKey="month" tickFormatter={fmtMonthLabel} {...axis} />
        <YAxis {...axis} tickFormatter={money} width={64} />
        <Tooltip
          {...tooltipStyle}
          labelFormatter={(l) => fmtMonthLabel(String(l))}
          formatter={(v, n) => [money(Math.abs(Number(v))), n]}
        />
        <Bar dataKey="New" stackId="a" fill={C.blue} isAnimationActive={false} />
        <Bar dataKey="Expansion" stackId="a" fill={C.above} isAnimationActive={false} />
        <Bar dataKey="Contraction" stackId="a" fill={C.below} isAnimationActive={false} />
        <Bar dataKey="Churn" stackId="a" fill={C.orange} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function RetentionLines({ data }: { data: { month: string; grr: number; nrr: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 16, right: 56, left: 8, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={C.grid} />
        <XAxis dataKey="month" tickFormatter={fmtMonthLabel} {...axis} />
        <YAxis
          {...axis}
          tickFormatter={(v) => fmtPct(Number(v))}
          domain={["auto", "auto"]}
          width={56}
        />
        <Tooltip
          {...tooltipStyle}
          labelFormatter={(l) => fmtMonthLabel(String(l))}
          formatter={(v, n) => [fmtPct(Number(v)), n === "nrr" ? "Monthly NRR" : "Monthly GRR"]}
        />
        {(["nrr", "grr"] as const).map((k) => (
          <Line
            key={k}
            type="monotone"
            dataKey={k}
            stroke={k === "nrr" ? C.blue : C.muted}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          >
            <LabelList
              dataKey={k}
              content={(p) => {
                const { x, y, index } = p as { x: number; y: number; index: number };
                return index === data.length - 1 ? (
                  <text x={x + 6} y={y + 4} fill={C.text} fontSize={12}>
                    {k.toUpperCase()}
                  </text>
                ) : null;
              }}
            />
          </Line>
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

export function BurnBars({ data }: { data: { month: string; burn: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 24, right: 8, left: 8, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={C.grid} />
        <XAxis dataKey="month" tickFormatter={fmtMonthLabel} {...axis} />
        <YAxis {...axis} tickFormatter={money} width={64} />
        <Tooltip
          {...tooltipStyle}
          labelFormatter={(l) => fmtMonthLabel(String(l))}
          formatter={(v) => [money(v), "Net burn"]}
        />
        <Bar dataKey="burn" fill={C.blue} isAnimationActive={false}>
          <LabelList dataKey="burn" position="top" formatter={money} fill={C.text} fontSize={11} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export const MIX_COLORS: Record<string, string> = {
  People: "var(--primary)",
  Outsourced: "var(--pos-above)",
  AI: "var(--pos-bottom)",
  Systems: "var(--pos-below)",
  Other: "var(--muted-foreground)",
};
export function MixBars({ data }: { data: Record<string, number | string>[] }) {
  const keys = Object.keys(MIX_COLORS);
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 16, right: 8, left: 8, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={C.grid} />
        <XAxis dataKey="month" tickFormatter={(m) => fmtMonthLabel(String(m))} {...axis} />
        <YAxis {...axis} tickFormatter={money} width={64} />
        <Tooltip
          {...tooltipStyle}
          labelFormatter={(l) => fmtMonthLabel(String(l))}
          formatter={(v, n) => [money(v), n]}
        />
        {keys.map((k) => (
          <Bar key={k} dataKey={k} stackId="m" fill={MIX_COLORS[k]} isAnimationActive={false} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

export function MixLegend() {
  return (
    <ul className="flex flex-wrap gap-3 text-xs text-muted-foreground">
      {Object.entries(MIX_COLORS).map(([k, c]) => (
        <li key={k} className="flex items-center gap-1">
          <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: c }} />
          {k}
        </li>
      ))}
    </ul>
  );
}
