import { APP_NAME } from "./brand";

/** Shared BS-003 and BS-009 copy for the app and deterministic exports. */
export const CONTACT_URL = "https://sharc.ai";

// Supplied by the owner after the external Sharc booking page and info form are live.
export const CONTACT_BOOKING_URL: string | null =
  "https://cal.reevo.ai/schedule/sheena-sharc-ai/15-minute-intro-call";
export const CONTACT_INFO_URL: string | null = "https://forms.reevo.ai/sharc-ai/contact-me";
export const CONTACT_LEAD_CAPTURE_READY = Boolean(CONTACT_BOOKING_URL && CONTACT_INFO_URL);

export const POSITIONING = {
  headline: "See how your SaaS business really runs.",
  intro: `Every SaaS company runs on three kinds of capacity: people, AI, and systems. ${APP_NAME} shows your growth, retention, efficiency, and cash alongside the mix of capacity behind them, so finance teams can see what's possible in minutes.`,
  privacy:
    "Free. Private: your numbers stay in your browser. Start with our sample company or upload your own.",
  upgradeTitle: "Want to talk through your numbers?",
  upgradeBody:
    "Sheena Weinberg built this calculator. Book time to talk about SaaS finance, AI operations, or a role on your team.",
  bookCta: "Book time with Sheena",
  infoCta: "Send Sheena a note",
  cta: "See Sharc →",
  footer: "Built by Sheena Weinberg, founder of Sharc.",
  usOnly: "Intended for users in the United States.",
} as const;

export const CONTACT_PLACEMENTS = [
  "overview",
  "board_summary",
  "board_export",
  "inputs",
  "post_import",
  "post_summary",
  "footer",
] as const;
export type ContactPlacement = (typeof CONTACT_PLACEMENTS)[number];

/** Fixed campaign parameters only. Never pass company names, figures, or other user input here. */
export function contactUrl(base: string, placement: ContactPlacement): string {
  const url = new URL(base);
  if (url.protocol !== "https:") throw new Error("Sharc links must use HTTPS");
  url.searchParams.set("utm_source", "calculator");
  url.searchParams.set("utm_medium", "app");
  url.searchParams.set("utm_campaign", "v1");
  url.searchParams.set("utm_content", placement);
  return url.toString();
}

export const OVERVIEW_INTRO_KEY = "saic:overview-intro:v1";
type PreferenceStorage = Pick<Storage, "getItem" | "setItem">;

/** First visit stays expanded; the next defaults to collapsed unless explicitly changed. */
export function beginOverviewVisit(storage: PreferenceStorage): boolean {
  try {
    const saved = storage.getItem(OVERVIEW_INTRO_KEY);
    if (saved === "expanded") return true;
    if (saved === "collapsed") return false;
    storage.setItem(OVERVIEW_INTRO_KEY, "collapsed");
  } catch {
    // Storage restrictions must not prevent access to the calculator.
  }
  return true;
}

export function saveOverviewPreference(storage: PreferenceStorage, expanded: boolean): void {
  try {
    storage.setItem(OVERVIEW_INTRO_KEY, expanded ? "expanded" : "collapsed");
  } catch {
    // The current visit still responds when browser storage is unavailable.
  }
}

export type ContactPromptKind = "post_import" | "post_summary";
export const CONTACT_PROMPT_COPY: Record<ContactPromptKind, string> = {
  post_import: "Want a second read on what these numbers say? Book time with Sheena.",
  post_summary: "Want to talk through this board summary? Book time with Sheena.",
};
const PROMPT_KEYS: Record<ContactPromptKind, string> = {
  post_import: "saic:sharc-prompt:post-import:v1",
  post_summary: "saic:sharc-prompt:post-summary:v1",
};

export function isSharcPromptDismissed(
  kind: ContactPromptKind,
  storage: Pick<Storage, "getItem">,
): boolean {
  try {
    return storage.getItem(PROMPT_KEYS[kind]) === "dismissed";
  } catch {
    return false;
  }
}

export function dismissSharcPrompt(kind: ContactPromptKind, storage: PreferenceStorage): void {
  try {
    storage.setItem(PROMPT_KEYS[kind], "dismissed");
  } catch {
    // The current visit still dismisses the prompt when browser storage is unavailable.
  }
}

export function bookingCtaMarkdown(
  bookingUrl: string | null = CONTACT_BOOKING_URL,
  infoUrl: string | null = CONTACT_INFO_URL,
): string {
  const links: string[] = [];
  if (bookingUrl && infoUrl) {
    links.push(
      `[${POSITIONING.bookCta}](${contactUrl(bookingUrl, "board_export")})`,
      `[${POSITIONING.infoCta}](${contactUrl(infoUrl, "board_export")})`,
    );
  }
  return `## ${POSITIONING.upgradeTitle}\n\n${POSITIONING.upgradeBody}\n\n${links.join("\n\n")}\n`;
}
