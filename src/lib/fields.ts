import type { NumericField } from "./types";

export interface FieldDef {
  key: NumericField;
  csv: string;
  label: string;
  unit: "$" | "count";
}

/** Input fields in CSV column order. CSV names match the Larkspur sample file. */
export const FIELDS: FieldDef[] = [
  { key: "beginningArr", csv: "beginning_arr", label: "Beginning ARR", unit: "$" },
  { key: "newArr", csv: "new_arr", label: "New ARR", unit: "$" },
  { key: "expansionArr", csv: "expansion_arr", label: "Expansion ARR", unit: "$" },
  { key: "contractionArr", csv: "contraction_arr", label: "Contraction ARR", unit: "$" },
  { key: "churnedArr", csv: "churned_arr", label: "Churned ARR (at notice)", unit: "$" },
  {
    key: "customersStart",
    csv: "customers_start",
    label: "Customers at start of month",
    unit: "count",
  },
  { key: "newCustomers", csv: "new_customers", label: "New customers", unit: "count" },
  {
    key: "churnedCustomers",
    csv: "churned_customers",
    label: "Churned customers (at notice)",
    unit: "count",
  },
  { key: "revenue", csv: "revenue", label: "Revenue (GAAP)", unit: "$" },
  {
    key: "costOfRevenueExAi",
    csv: "cost_of_revenue_ex_ai",
    label: "Cost of revenue, excluding product AI",
    unit: "$",
  },
  { key: "productAiCost", csv: "product_ai_cost", label: "Product AI cost", unit: "$" },
  { key: "salesMarketing", csv: "sales_marketing", label: "Sales and marketing spend", unit: "$" },
  { key: "otherOpex", csv: "other_opex", label: "Other opex (R&D, G&A)", unit: "$" },
  {
    key: "peopleSpend",
    csv: "people_spend",
    label: "People spend (fully loaded, excl. SBC)",
    unit: "$",
  },
  { key: "outsourcedSpend", csv: "outsourced_spend", label: "Outsourced spend", unit: "$" },
  { key: "operatingAiSpend", csv: "operating_ai_spend", label: "Operating AI spend", unit: "$" },
  { key: "systemsSpend", csv: "systems_spend", label: "Systems spend", unit: "$" },
  {
    key: "otherSpend",
    csv: "other_spend",
    label: "Other spend (media, facilities, travel)",
    unit: "$",
  },
  { key: "sbc", csv: "sbc", label: "Stock-based compensation", unit: "$" },
  { key: "endingFte", csv: "ending_fte", label: "Ending FTE", unit: "count" },
  { key: "endingCash", csv: "ending_cash", label: "Ending cash", unit: "$" },
  { key: "financingInflows", csv: "financing_inflows", label: "Financing inflows", unit: "$" },
  { key: "operatingCashFlow", csv: "operating_cash_flow", label: "Operating cash flow", unit: "$" },
  { key: "capex", csv: "capex", label: "Capital expenditures", unit: "$" },
];
