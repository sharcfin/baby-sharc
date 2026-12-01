import { describe, expect, it } from "vitest";
import { endingArr } from "@/lib/metrics";
import { SAMPLES, getSample } from "@/lib/samples";

describe("built-in example companies", () => {
  it("offers Larkspur, Stillwater and Copperline", () => {
    expect(SAMPLES.map((s) => s.id)).toEqual(["larkspur", "stillwater", "copperline"]);
  });
  it("loads each example with its expected ending ARR", () => {
    const end = (id: "larkspur" | "stillwater" | "copperline") => {
      const rows = getSample(id).dataset.rows;
      return endingArr(rows, rows.length - 1);
    };
    expect(getSample("stillwater").dataset.rows).toHaveLength(10);
    expect(end("stillwater")).toBe(2805000);
    expect(end("copperline")).toBe(25345000);
  });
});
