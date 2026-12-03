/** Number formats from the spec: $K/$M one decimal, % one decimal, months one decimal, ratios two decimals. */
export function fmtMoney(v: number): string {
  const sign = v < 0 ? "-" : "";
  const a = Math.abs(v);
  if (a >= 1_000_000) return `${sign}$${(a / 1_000_000).toFixed(1)}M`;
  if (a >= 1_000) return `${sign}$${(a / 1_000).toFixed(1)}K`;
  return `${sign}$${a.toFixed(0)}`;
}
/** Dollars per dollar, e.g. $3.30. */
export function fmtDollarRatio(v: number): string {
  return `${v < 0 ? "-" : ""}$${Math.abs(v).toFixed(2)}`;
}
/** Takes a fraction (0.589) and returns "58.9%". */
export function fmtPct(fraction: number): string {
  return `${(fraction * 100).toFixed(1)}%`;
}
export function fmtNum1(v: number): string {
  return v.toFixed(1);
}
export function fmtMonths(v: number): string {
  return `${v.toFixed(1)} mo`;
}
export function fmtRatio(v: number): string {
  return v.toFixed(2);
}
export function fmtInt(v: number): string {
  return Math.round(v).toLocaleString("en-US");
}
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
export function fmtMonthLabel(ym: string): string {
  const [y, m] = ym.split("-");
  return `${MONTHS[Number(m) - 1] ?? "?"} ${y ?? ""}`;
}
export function fmtMonthYearLong(ym: string): string {
  const [y, m] = ym.split("-");
  return `${MONTHS_LONG[Number(m) - 1] ?? "?"} ${y ?? ""}`;
}
/** Adds whole months to a YYYY-MM string. */
export function addMonths(ym: string, n: number): string {
  const [y, m] = ym.split("-").map(Number);
  const total = (y ?? 0) * 12 + ((m ?? 1) - 1) + Math.floor(n);
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, "0")}`;
}
