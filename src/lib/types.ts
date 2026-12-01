/** One month of operating data. All money in USD; losses entered as positive numbers. */
export interface MonthInput {
  month: string; // YYYY-MM
  beginningArr: number;
  newArr: number;
  expansionArr: number;
  contractionArr: number;
  churnedArr: number;
  customersStart: number;
  newCustomers: number;
  churnedCustomers: number;
  revenue: number;
  costOfRevenueExAi: number;
  productAiCost: number;
  salesMarketing: number;
  otherOpex: number;
  peopleSpend: number;
  outsourcedSpend: number;
  operatingAiSpend: number;
  systemsSpend: number;
  otherSpend: number;
  sbc: number;
  endingFte: number;
  endingCash: number;
  financingInflows: number;
  operatingCashFlow: number;
  capex: number;
}

export type NumericField = Exclude<keyof MonthInput, "month">;

export interface Dataset {
  companyName: string;
  rows: MonthInput[];
}

export type StageId = "lt5" | "5to20" | "20to50" | "50to100" | "gt100";

/** A metric value, or null with the reason it is not meaningful ("n/m"). */
export interface MetricResult {
  value: number | null;
  reason?: string;
  /** Text shown in place of "n/m" when the null has a plain answer, e.g. "Cash-flow positive". */
  display?: string;
  /** Qualifier shown with the value, e.g. "annualized". */
  note?: string;
}
