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
const value = (key: string, entry: MetaEntry) => entry[key];

describe("Homepage metadata", () => {
  it("titles the page with the Sharc brand and the landing headline", () => {
    const title = meta.find((entry) => value("title", entry));
    expect(title && value("title", title)).toBe(TITLE);
  });

  it("describes the free demo in the words the page shows", () => {
    const description = meta.find((entry) => value("name", entry) === "description");
    expect(description && value("content", description)).toBe(DESCRIPTION);
  });

  it("repeats the same title and description for social previews", () => {
    const ogTitle = meta.find((entry) => value("property", entry) === "og:title");
    const ogDescription = meta.find((entry) => value("property", entry) === "og:description");
    const twitterTitle = meta.find((entry) => value("name", entry) === "twitter:title");
    const twitterDescription = meta.find((entry) => value("name", entry) === "twitter:description");
    expect(ogTitle && value("content", ogTitle)).toBe(TITLE);
    expect(ogDescription && value("content", ogDescription)).toBe(DESCRIPTION);
    expect(twitterTitle && value("content", twitterTitle)).toBe(TITLE);
    expect(twitterDescription && value("content", twitterDescription)).toBe(DESCRIPTION);
  });
});
