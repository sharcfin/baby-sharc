import { APP_NAME } from "./brand";

/** Shared BS-003 copy for the app and deterministic exports. */
export const SHARC_URL = "https://sharc.ai";
export const POSITIONING = {
  headline: "See how your SaaS business really runs.",
  intro: `Every SaaS company runs on three kinds of capacity: people, AI, and systems. ${APP_NAME} shows your growth, retention, efficiency, and cash alongside the mix of capacity behind them, so finance teams can see what's possible in minutes.`,
  privacy:
    "Free. Private: your numbers stay in your browser. Start with our sample company or upload your own.",
  upgradeTitle: "Want this running on your live data?",
  upgradeBody:
    "This free version runs on numbers you enter or upload. Sharc connects the same metrics, benchmarks, and board summary directly to your accounting system, CRM, and reporting tools, keeps them current automatically, and sets it all up with your team.",
  cta: "See Sharc →",
  footer: `${APP_NAME} is a free preview of Sharc, the AI-native operating suite for finance and executive teams. Built by Sheena Weinberg.`,
} as const;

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

export function sharcUpgradeMarkdown(): string {
  return `## ${POSITIONING.upgradeTitle}\n\n${POSITIONING.upgradeBody}\n\n[${POSITIONING.cta}](${SHARC_URL})\n`;
}
