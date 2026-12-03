import { readFileSync } from "node:fs";
import path from "node:path";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SharcLeadActions, SharcUpgrade } from "@/components/calc/SharcPositioning";
import {
  dismissSharcPrompt,
  isSharcPromptDismissed,
  sharcUpgradeMarkdown,
  sharcUrl,
} from "@/lib/positioning";
import { Route as InputsRoute } from "@/routes/inputs";
import { Route as SummaryRoute } from "@/routes/board-summary";
import { AppStateProvider } from "@/state/app-state";

const urls = vi.hoisted(() => ({
  booking: "https://cal.example.com/sharc/walkthrough",
  info: "https://forms.example.com/sharc/info",
}));

vi.mock("@/lib/positioning", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/positioning")>();
  return {
    ...actual,
    SHARC_BOOKING_URL: urls.booking,
    SHARC_INFO_URL: urls.info,
    SHARC_LEAD_CAPTURE_READY: true,
  };
});

const track = vi.fn<(event: string, properties?: Record<string, unknown>) => string | null>(
  () => null,
);
const writeText = vi.fn();

beforeEach(() => {
  localStorage.clear();
  track.mockClear();
  writeText.mockReset();
  writeText.mockResolvedValue(undefined);
  window.__lovableEvents = { track };
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
});

afterEach(() => {
  cleanup();
  delete window.__lovableEvents;
  vi.restoreAllMocks();
});

function preventNavigation(element: Element) {
  element.addEventListener("click", (event) => event.preventDefault());
}

function renderInputs() {
  const Inputs = InputsRoute.options.component;
  if (!Inputs) throw new Error("Inputs route has no component");
  render(
    <TooltipProvider>
      <AppStateProvider>
        <Inputs />
      </AppStateProvider>
    </TooltipProvider>,
  );
}

function renderSummary() {
  const Summary = SummaryRoute.options.component;
  if (!Summary) throw new Error("Summary route has no component");
  render(
    <AppStateProvider>
      <Summary />
    </AppStateProvider>,
  );
}

function importOwnCsv() {
  const csv = readFileSync(path.resolve(__dirname, "fixtures/larkspur-sample.csv"), "utf8");
  const file = new File([csv], "private-figures.csv", { type: "text/csv" });
  Object.defineProperty(file, "text", { value: () => Promise.resolve(csv) });
  fireEvent.change(screen.getByLabelText("CSV file"), { target: { files: [file] } });
}

describe("BS-009 Sharc lead capture", () => {
  it("adds only fixed campaign parameters and preserves existing destination parameters", () => {
    const linked = new URL(sharcUrl(`${urls.booking}?existing=kept`, "overview"));
    expect(linked.searchParams.get("existing")).toBe("kept");
    expect(linked.searchParams.get("utm_source")).toBe("calculator");
    expect(linked.searchParams.get("utm_medium")).toBe("app");
    expect(linked.searchParams.get("utm_campaign")).toBe("v1");
    expect(linked.searchParams.get("utm_content")).toBe("overview");
    expect([...linked.searchParams.keys()]).toHaveLength(5);
  });

  it("opens both actions in a new tab and sends placement-only events", () => {
    render(
      <SharcLeadActions placement="post_import" bookingUrl={urls.booking} infoUrl={urls.info} />,
    );
    const book = screen.getByRole("link", { name: "Book a 15-min walkthrough" });
    const info = screen.getByRole("link", { name: "Request more info" });
    expect(book).toHaveAttribute("target", "_blank");
    expect(info).toHaveAttribute("target", "_blank");
    expect(book).toHaveAttribute("href", sharcUrl(urls.booking, "post_import"));
    expect(info).toHaveAttribute("href", sharcUrl(urls.info, "post_import"));
    preventNavigation(book);
    preventNavigation(info);
    fireEvent.click(book);
    fireEvent.click(info);
    expect(track.mock.calls).toEqual([
      ["project.sharc_book_clicked", { placement: "post_import" }],
      ["project.sharc_info_clicked", { placement: "post_import" }],
    ]);
  });

  it("puts both actions and See Sharc in upgrade blocks and Markdown exports", () => {
    render(<SharcUpgrade placement="overview" />);
    expect(screen.getByRole("link", { name: "Book a 15-min walkthrough" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Request more info" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "See Sharc →" })).toHaveAttribute(
      "href",
      sharcUrl("https://sharc.ai", "overview"),
    );
    const markdown = sharcUpgradeMarkdown(urls.booking, urls.info);
    expect(markdown).toContain(
      `[Book a 15-min walkthrough](${sharcUrl(urls.booking, "board_export")})`,
    );
    expect(markdown).toContain(`[Request more info](${sharcUrl(urls.info, "board_export")})`);
    expect(markdown).toContain(`[See Sharc →](${sharcUrl("https://sharc.ai", "board_export")})`);
  });

  it("remembers each prompt dismissal independently", () => {
    dismissSharcPrompt("post_import", localStorage);
    expect(isSharcPromptDismissed("post_import", localStorage)).toBe(true);
    expect(isSharcPromptDismissed("post_summary", localStorage)).toBe(false);
    expect(localStorage.getItem("saic:sharc-prompt:post-import:v1")).toBe("dismissed");
  });

  it("shows the post-import prompt once per visit and stays dismissed on later imports", async () => {
    renderInputs();
    importOwnCsv();
    const copy =
      "Running this every month? Sharc connects directly to your accounting system and CRM.";
    expect(await screen.findByText(copy)).toBeInTheDocument();

    importOwnCsv();
    await waitFor(() =>
      expect(
        track.mock.calls.filter(([event]) => event === "project.calculator_interaction"),
      ).toHaveLength(2),
    );
    expect(screen.getAllByText(copy)).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(isSharcPromptDismissed("post_import", localStorage)).toBe(true);

    importOwnCsv();
    await waitFor(() =>
      expect(
        track.mock.calls.filter(([event]) => event === "project.calculator_interaction"),
      ).toHaveLength(3),
    );
    expect(screen.queryByText(copy)).not.toBeInTheDocument();
  });

  it("shows the summary prompt once after repeated successful copies", async () => {
    renderSummary();
    const copy = "Want this board summary generated automatically every month?";
    fireEvent.click(screen.getByRole("button", { name: /^Copy$/ }));
    expect(await screen.findByText(copy)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Copy$/ }));
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(2));
    expect(screen.getAllByText(copy)).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(isSharcPromptDismissed("post_summary", localStorage)).toBe(true);
  });

  it("does not show the same prompt again after leaving and returning within one visit", async () => {
    const Summary = SummaryRoute.options.component;
    if (!Summary) throw new Error("Summary route has no component");
    const view = render(
      <AppStateProvider>
        <Summary />
      </AppStateProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: /^Copy$/ }));
    expect(
      await screen.findByText("Want this board summary generated automatically every month?"),
    ).toBeInTheDocument();

    view.rerender(
      <AppStateProvider>
        <div>Another calculator screen</div>
      </AppStateProvider>,
    );
    view.rerender(
      <AppStateProvider>
        <Summary />
      </AppStateProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: /^Copy$/ }));
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(2));
    expect(
      screen.queryByText("Want this board summary generated automatically every month?"),
    ).not.toBeInTheDocument();
  });

  it("shows the summary prompt after a Markdown download", async () => {
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: vi.fn(() => "blob:summary"),
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      value: vi.fn(),
    });
    renderSummary();
    fireEvent.click(screen.getByRole("button", { name: "Download Markdown" }));
    expect(
      await screen.findByText("Want this board summary generated automatically every month?"),
    ).toBeInTheDocument();
    expect(track).toHaveBeenCalledWith("project.calculator_interaction", {
      action: "summary_downloaded",
      own_data: false,
    });
  });

  it("does not show the summary prompt after a failed copy", async () => {
    writeText.mockRejectedValue(new Error("Clipboard denied"));
    renderSummary();
    fireEvent.click(screen.getByRole("button", { name: /^Copy$/ }));
    await waitFor(() => expect(writeText).toHaveBeenCalledOnce());
    expect(
      screen.queryByText("Want this board summary generated automatically every month?"),
    ).not.toBeInTheDocument();
  });

  it("sends neither lead event when Global Privacy Control is on", () => {
    Object.defineProperty(navigator, "globalPrivacyControl", { value: true, configurable: true });
    render(<SharcLeadActions placement="overview" bookingUrl={urls.booking} infoUrl={urls.info} />);
    const book = screen.getByRole("link", { name: "Book a 15-min walkthrough" });
    const info = screen.getByRole("link", { name: "Request more info" });
    preventNavigation(book);
    preventNavigation(info);
    fireEvent.click(book);
    fireEvent.click(info);
    expect(track).not.toHaveBeenCalled();
    Object.defineProperty(navigator, "globalPrivacyControl", { value: false, configurable: true });
  });
});
