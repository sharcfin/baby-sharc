import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { CompanyName, PageHeader } from "@/components/calc/AppShell";
import { SampleSwitcher } from "@/components/calc/SampleSwitcher";
import { OverviewIntro } from "@/components/calc/ContactPositioning";
import { getSample } from "@/lib/samples";
import { AppStateProvider, useAppState } from "@/state/app-state";

beforeEach(() => localStorage.clear());
afterEach(() => cleanup());

/** Mimics a CSV import: own data replaces the example company. */
function LoadOwnCompany() {
  const { setUserData } = useAppState();
  return (
    <button
      type="button"
      onClick={() =>
        setUserData({ companyName: "Harborline Foods", rows: getSample("larkspur").dataset.rows })
      }
    >
      load own company
    </button>
  );
}

describe("Company name on calculator screens", () => {
  it("shows the selected example company in the page header", () => {
    render(
      <AppStateProvider>
        <PageHeader title="Retention" intro="Churn is counted at notice." />
      </AppStateProvider>,
    );
    expect(screen.getByText("Company")).toBeInTheDocument();
    expect(screen.getByText("Larkspur")).toBeInTheDocument();
  });

  it("shows the uploaded company name instead of the example", () => {
    render(
      <AppStateProvider>
        <LoadOwnCompany />
        <PageHeader title="Growth" />
      </AppStateProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "load own company" }));
    expect(screen.getByText("Harborline Foods")).toBeInTheDocument();
    expect(screen.queryByText("Larkspur")).not.toBeInTheDocument();
  });

  it("follows the example switch", () => {
    render(
      <AppStateProvider>
        <SampleSwitcher />
        <CompanyName />
      </AppStateProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Copperline" }));
    expect(screen.getByTitle("Copperline")).toBeInTheDocument();
    expect(screen.queryByTitle("Larkspur")).not.toBeInTheDocument();
  });

  it("shows the company name on the overview intro row", () => {
    render(
      <AppStateProvider>
        <OverviewIntro />
      </AppStateProvider>,
    );
    expect(screen.getByText("Larkspur")).toBeInTheDocument();
  });
});
