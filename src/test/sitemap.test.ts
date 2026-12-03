import { readFileSync } from "node:fs";
import { join } from "node:path";
import { QueryClient } from "@tanstack/react-query";
import { createRootRoute, createRoute, createRouter } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";
import { routeTree } from "@/routeTree.gen";
import { SITE_URL } from "@/lib/head";
import { sitemapPathForLocation, sitemapStaticPaths, sitemapXML } from "@/lib/sitemap";

describe("Public sitemap", () => {
  const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

  it("includes all thirteen public calculator and introduction pages, not the sitemap endpoint", () => {
    expect(sitemapStaticPaths(router)).toEqual([
      "/",
      "/about",
      "/board-summary",
      "/efficiency",
      "/glossary",
      "/growth",
      "/how-it-was-built",
      "/inputs",
      "/overview",
      "/privacy",
      "/resource-mix",
      "/retention",
      "/unit-economics",
    ]);
  });

  it("uses the custom public domain without invented lastmod dates", () => {
    const xml = sitemapXML(
      "https://www.saascalc.sheenaweinberg.com",
      sitemapStaticPaths(router).map((path) => ({ path })),
    );
    expect(xml).toContain("<loc>https://www.saascalc.sheenaweinberg.com/about</loc>");
    expect(xml).not.toContain("<lastmod>");
    const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
    expect(urls.length).toBe(13);
    expect(
      urls.every(
        (url) =>
          url !== undefined && new URL(url).origin === "https://www.saascalc.sheenaweinberg.com",
      ),
    ).toBe(true);
  });

  it("excludes an entire private subtree even if a descendant opts in", () => {
    const root = createRootRoute({ staticData: { sitemap: false } });
    const home = createRoute({
      getParentRoute: () => root,
      path: "/",
      staticData: { sitemap: true },
    });
    const privateLayout = createRoute({
      getParentRoute: () => root,
      path: "private",
      staticData: { sitemap: "exclude-subtree" },
    });
    const child = createRoute({
      getParentRoute: () => privateLayout,
      path: "child",
      staticData: { sitemap: true },
    });
    const privateRouter = createRouter({
      routeTree: root.addChildren([home, privateLayout.addChildren([child])]),
    });
    expect(sitemapStaticPaths(privateRouter)).toEqual(["/"]);
  });

  it("rejects query strings and external paths", () => {
    expect(() =>
      sitemapXML("https://www.saascalc.sheenaweinberg.com", [{ path: "//example.com" }]),
    ).toThrow("Invalid sitemap path");
    expect(
      sitemapPathForLocation(
        router,
        { pathname: "/about", publicHref: "/about?secret=1" },
        "/about",
      ),
    ).toBeUndefined();
  });
});

describe("Crawler rules", () => {
  const robots = readFileSync(join(process.cwd(), "public", "robots.txt"), "utf8");

  it("points crawlers at the sitemap on the live primary address", () => {
    expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
    expect(robots).not.toMatch(/babysharc/i);
  });
});
