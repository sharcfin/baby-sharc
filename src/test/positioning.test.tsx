import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { OverviewIntro, BookingCta } from "@/components/calc/ContactPositioning";
import {
  beginOverviewVisit,
  OVERVIEW_INTRO_KEY,
  saveOverviewPreference,
  CONTACT_BOOKING_URL,
  CONTACT_INFO_URL,
  contactUrl,
} from "@/lib/positioning";
import { AppStateProvider } from "@/state/app-state";

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  delete window.__lovableEvents;
});

describe("Overview intro preference", () => {
  it("expands the first visit and collapses the second", () => {
    expect(beginOverviewVisit(localStorage)).toBe(true);
    expect(beginOverviewVisit(localStorage)).toBe(false);
  });

  it("persists an explicit expanded preference", () => {
    beginOverviewVisit(localStorage);
    saveOverviewPreference(localStorage, true);
    expect(beginOverviewVisit(localStorage)).toBe(true);
  });

  it("persists an explicit collapsed preference", () => {
    saveOverviewPreference(localStorage, false);
    expect(beginOverviewVisit(localStorage)).toBe(false);
  });

  it("resets independently without deleting company data", () => {
    localStorage.setItem("saic:data:v1", "company inputs");
    beginOverviewVisit(localStorage);
    localStorage.removeItem(OVERVIEW_INTRO_KEY);
    expect(beginOverviewVisit(localStorage)).toBe(true);
    expect(localStorage.getItem("saic:data:v1")).toBe("company inputs");
  });

  it("remains usable when storage is blocked", () => {
    const blocked = {
      getItem: () => {
        throw new Error("Denied");
      },
      setItem: () => {
        throw new Error("Denied");
      },
    };
    expect(beginOverviewVisit(blocked)).toBe(true);
    expect(() => saveOverviewPreference(blocked, false)).not.toThrow();
  });

  it("saves changes made through the collapse control", () => {
    render(
      <AppStateProvider>
        <OverviewIntro />
      </AppStateProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Less" }));
    expect(beginOverviewVisit(localStorage)).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "More" }));
    expect(beginOverviewVisit(localStorage)).toBe(true);
  });
});

describe("Booking destination", () => {
  it("uses the supplied Reevo page with fixed placement attribution", () => {
    expect(CONTACT_BOOKING_URL).toBe(
      "https://cal.reevo.ai/schedule/sheena-sharc-ai/15-minute-intro-call",
    );
    if (!CONTACT_BOOKING_URL) throw new Error("Booking URL is not configured");
    const linked = new URL(contactUrl(CONTACT_BOOKING_URL, "overview"));
    expect(linked.searchParams.get("utm_content")).toBe("overview");
    expect(linked.searchParams.get("utm_source")).toBe("calculator");
  });
});

describe("Info request destination", () => {
  it("uses the supplied Reevo form with fixed placement attribution", () => {
    expect(CONTACT_INFO_URL).toBe("https://forms.reevo.ai/sharc-ai/contact-me");
    if (!CONTACT_INFO_URL) throw new Error("Info URL is not configured");
    const linked = new URL(contactUrl(CONTACT_INFO_URL, "board_summary"));
    expect(linked.searchParams.get("utm_content")).toBe("board_summary");
    expect(linked.searchParams.get("utm_medium")).toBe("app");
  });
});

describe("Upgrade analytics privacy", () => {
  it("sends only the approved placement enum", () => {
    const track = vi.fn();
    window.__lovableEvents = { track };
    render(<BookingCta placement="overview" />);
    const link = screen.getByRole("link", { name: "Book time with Sheena" });
    link.addEventListener("click", (event) => event.preventDefault());
    fireEvent.click(link);
    expect(track.mock.calls).toEqual([["project.sharc_book_clicked", { placement: "overview" }]]);
  });

  it("works without optional analytics", () => {
    render(<BookingCta placement="board_summary" />);
    const link = screen.getByRole("link", { name: "Book time with Sheena" });
    link.addEventListener("click", (event) => event.preventDefault());
    expect(() => fireEvent.click(link)).not.toThrow();
  });
});
