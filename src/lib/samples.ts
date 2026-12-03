import larkspur from "@/data/larkspur.json";
import stillwaterCsv from "@/data/stillwater-edge-cases.csv?raw";
import copperlineCsv from "@/data/copperline-profitable.csv?raw";
import { parseCsv } from "./csv";
import type { Dataset } from "./types";

export type SampleId = "larkspur" | "stillwater" | "copperline";

export interface Sample {
  id: SampleId;
  label: string;
  blurb: string;
  dataset: Dataset;
}

function fromCsv(name: string, text: string): Dataset {
  const res = parseCsv(text);
  return { companyName: name, rows: res.ok ? res.rows : [] };
}

export const SAMPLES: Sample[] = [
  {
    id: "larkspur",
    label: "Larkspur",
    blurb: "A fictional AI-native B2B SaaS company, growing and burning cash.",
    dataset: larkspur as Dataset,
  },
  {
    id: "stillwater",
    label: "Stillwater",
    blurb: "A fictional company with messy data: 10 months, broken totals and a short runway.",
    dataset: fromCsv("Stillwater", stillwaterCsv),
  },
  {
    id: "copperline",
    label: "Copperline",
    blurb: "A fictional profitable company: cash-flow positive with strong retention.",
    dataset: fromCsv("Copperline", copperlineCsv),
  },
];

export const DEFAULT_SAMPLE: SampleId = "larkspur";

export function getSample(id: SampleId): Sample {
  return SAMPLES.find((s) => s.id === id) ?? (SAMPLES[0] as Sample);
}

export function isSampleId(v: unknown): v is SampleId {
  return SAMPLES.some((s) => s.id === v);
}
