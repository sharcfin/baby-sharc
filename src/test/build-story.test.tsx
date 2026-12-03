import { QueryClient } from "@tanstack/react-query";
import { createMemoryHistory, createRouter, RouterProvider } from "@tanstack/react-router";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { BUILD_STORY } from "@/lib/build-story";
import { routeTree } from "@/routeTree.gen";

afterEach(() => cleanup());

const storyText = () => BUILD_STORY.map((step) => `${step.prompt} ${step.result}`).join("\n");

async function renderStoryPage() {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: ["/how-i-built-it"] }),
    context: { queryClient: new QueryClient() },
  });
  await router.load();
  render(<RouterProvider router={router} />);
}

describe("Build story content", () => {
  it("lists a bounded set of milestone prompts, each with its result", () => {
    expect(BUILD_STORY.length).toBeGreaterThanOrEqual(15);
    expect(BUILD_STORY.length).toBeLessThanOrEqual(25);
    for (const step of BUILD_STORY) {
      expect(step.prompt.trim().length).toBeGreaterThan(0);
      expect(step.result.trim().length).toBeGreaterThan(0);
      expect(step.date).toMatch(/^[A-Z][a-z]{2} \d{1,2}, \d{4}$/);
      expect(step.time).toMatch(/^\d{1,2}:\d{2} (am|pm)$/);
    }
  });

  it("keeps personal addresses, placeholders and em dashes out of the published prompts", () => {
    const text = storyText();
    expect(text).not.toContain("@");
    expect(text).not.toMatch(/\[[A-Z][A-Z ]*\]/);
    expect(text).not.toContain("\u2014");
  });
});

describe("Build story page", () => {
  it("renders every prompt and its result", async () => {
    await renderStoryPage();

    expect(screen.getByRole("heading", { name: "How I built this" })).toBeTruthy();
    expect(screen.getAllByRole("listitem")).toHaveLength(BUILD_STORY.length);
    for (const step of BUILD_STORY) {
      expect(screen.getByText(step.prompt)).toBeTruthy();
      expect(screen.getByText(step.result)).toBeTruthy();
    }
  });

  it("is reachable from the header and the footer on every screen", async () => {
    await renderStoryPage();
    const header = screen.getByRole("banner");
    const footer = screen.getByRole("contentinfo");
    expect(within(header).getByRole("link", { name: "How I built this" })).toBeTruthy();
    expect(within(footer).getByRole("link", { name: "How I built this" })).toBeTruthy();
  });
});
