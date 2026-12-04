import { describe, expect, it } from "vitest";

import { Route as LandingRoute } from "@/routes/index";

const TITLE = "Sharc | Find where your SaaS growth is leaking";
const DESCRIPTION =
  "A free, working Sharc demo for SaaS founders, CFOs, and operators. Enter your core metrics and get a board-ready read on retention, CAC payback, burn, and where to focus next.";

type MetaEntry = Record<string, string | undefined>;

function readMeta(): MetaEntry[] {
  const head = LandingRoute.options.head as unknown as (options?: unknown) => {
    meta?: MetaEntry[];
  };
  return head({}).meta ?? [];
}

const meta = readMeta();

describe("Homepage metadata", () => {
  it("titles the page with the Sharc brand and the landing headline", () => {
    expect(meta.find((entry) => entry.title)?.title).toBe(TITLE);
  });

  it("describes the free demo in the words the page shows", () => {
    expect(meta.find((entry) => entry.name === "description")?.content).toBe(DESCRIPTION);
  });

  it("repeats the same title and description for social previews", () => {
    expect(meta.find((entry) => entry.property === "og:title")?.content).toBe(TITLE);
    expect(meta.find((entry) => entry.property === "og:description")?.content).toBe(DESCRIPTION);
    expect(meta.find((entry) => entry.name === "twitter:title")?.content).toBe(TITLE);
    expect(meta.find((entry) => entry.name === "twitter:description")?.content).toBe(DESCRIPTION);
  });
});
