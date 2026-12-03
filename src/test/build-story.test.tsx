import { QueryClient } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRouter,
  isRedirect,
  RouterProvider,
} from "@tanstack/react-router";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Route as LegacyRoute } from "@/routes/how-i-built-it";
import { routeTree } from "@/routeTree.gen";

afterEach(() => cleanup());

describe("Build method navigation", () => {
  it("permanently redirects the old story address to the teaching method", async () => {
    const router = createRouter({
      routeTree,
      history: createMemoryHistory({ initialEntries: ["/how-i-built-it"] }),
      context: { queryClient: new QueryClient() },
    });
    await router.load();
    expect(router.state.location.pathname).toBe("/how-it-was-built");
    expect(LegacyRoute.options.staticData?.sitemap).toBe(false);
  });

  it("uses HTTP 301 rather than a temporary redirect", () => {
    const beforeLoad = LegacyRoute.options.beforeLoad;
    if (!beforeLoad) throw new Error("Missing legacy redirect");
    // The redirect has no dependency on loader context or company data.
    const call = beforeLoad as () => unknown;
    try {
      call();
      throw new Error("Expected a redirect");
    } catch (error) {
      expect(isRedirect(error)).toBe(true);
      if (!isRedirect(error)) throw error;
      expect(error.status).toBe(301);
      expect(error.options.to).toBe("/how-it-was-built");
    }
  });

  it("links to the new address from both the header and the footer", async () => {
    const router = createRouter({
      routeTree,
      history: createMemoryHistory({ initialEntries: ["/how-it-was-built"] }),
      context: { queryClient: new QueryClient() },
    });
    await router.load();
    render(<RouterProvider router={router} />);
    const header = screen.getAllByRole("banner")[0];
    const footer = screen.getAllByRole("contentinfo").at(-1);
    if (!header || !footer) throw new Error("Missing site navigation");
    expect(
      within(header).getByRole("link", { name: "How it was built" }).getAttribute("href"),
    ).toBe("/how-it-was-built");
    expect(
      within(footer).getByRole("link", { name: "How it was built" }).getAttribute("href"),
    ).toBe("/how-it-was-built");
  });
});
