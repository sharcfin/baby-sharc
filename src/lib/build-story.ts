/**
 * The prompts that built this calculator, in order, with what each one produced.
 *
 * Adapted from the project chat for length and clarity, not verbatim quotes.
 * Related requests are combined. Personal contact details and private notes
 * are left out on purpose: this page is public.
 */
export interface BuildStoryStep {
  /** Display date, for example "Dec 1, 2026". */
  date: string;
  /** Display time, 12 hour clock, for example "7:56 pm". */
  time: string;
  /** The owner's request, lightly edited or combined with related requests. */
  prompt: string;
  /** What the prompt produced in the app. */
  result: string;
}

export const BUILD_STORY: BuildStoryStep[] = [
  {
    date: "Dec 1, 2026",
    time: "7:56 pm",
    prompt: "Build the SaaS efficiency calculator described in this specification.",
    result:
      "The build spec arrived as a document with that name on it. One pass produced v1: nine screens, the metrics engine, the Larkspur sample company, CSV import and export, editable inputs, reconciliation checks, a board summary, a glossary, dark mode and a phone layout.",
  },
  {
    date: "Dec 1, 2026",
    time: "8:11 pm",
    prompt: "Add a landing page and an About page. The calculator jumps straight into the numbers.",
    result:
      "A landing page at /, the calculator moved to /overview, and an About page covering method, v1 limits and where your data lives.",
  },
  {
    date: "Dec 1, 2026",
    time: "8:20 pm",
    prompt:
      "Keep only the introduction on the homepage and simplify the design and spacing. It feels too busy.",
    result:
      "The homepage became one spacious introduction section. Calculator controls, benchmark notes and extra buttons stayed off it.",
  },
  {
    date: "Dec 1, 2026",
    time: "8:20 pm",
    prompt:
      "Add analytics to track landing-page visits, clicks into the calculator, and key calculator interactions.",
    result:
      "Cookie-free events with fixed names only. No company name, figure or file contents is ever sent.",
  },
  {
    date: "Dec 1, 2026",
    time: "8:22 pm",
    prompt: "Use these uploaded images throughout the site and in the shared-link thumbnail.",
    result:
      "Seven uploaded shark drawings became the header mark, the favicon and the share thumbnail.",
  },
  {
    date: "Dec 1, 2026",
    time: "8:58 pm",
    prompt:
      "Identify likely efficiency opportunities from the operating metrics and explain them without requiring an AI gateway.",
    result:
      "A rules-based opportunity finder instead: ten fixed thresholds, cards ranked by how far each number sits past its limit, all in the browser, no AI and no key.",
  },
  {
    date: "Dec 1, 2026",
    time: "9:01 pm",
    prompt:
      "Check uploaded data for invalid values, missing months, and totals or subtotals that do not match their parts. Show a clear warning summary.",
    result:
      "Imports skip Total rows, compare uploaded totals against their parts, and the checks box opens with a summary grouped by problem type.",
  },
  {
    date: "Dec 1, 2026",
    time: "9:42 pm",
    prompt: "Add the supplied positioning copy and a Sharc upgrade path exactly as written.",
    result:
      "One shared copy module, an upgrade block on Overview and at the end of Board Summary including its exports, and a footer line on every screen.",
  },
  {
    date: "Dec 1, 2026",
    time: "9:50 pm",
    prompt: "Review the site's search setup and fix the failing checks.",
    result:
      "A sitemap generated from the router, crawler rules, and canonical and share URLs aligned to one address.",
  },
  {
    date: "Dec 1, 2026",
    time: "9:59 pm",
    prompt:
      "Rename it Sheena's SaaS + AI Efficiency Calculator. Keep the cute shark logo and drop the Baby Sharc branding.",
    result:
      "The name moved into one constant and followed through navigation, page metadata, summary exports and the share image.",
  },
  {
    date: "Dec 1, 2026",
    time: "10:28 pm",
    prompt:
      "Test the additional datasets and let visitors switch between all three example companies.",
    result:
      "Stillwater and Copperline became regression fixtures, and a switcher lets visitors flip between a growing company, one with messy data, and a profitable one.",
  },
  {
    date: "Dec 1, 2026",
    time: "11:00 pm",
    prompt:
      "Make clear that the source is available for transparency, but reuse requires approval. Replace the MIT license with an approval notice.",
    result:
      "The MIT license file was deleted, the project was marked all rights reserved, and the landing page says anyone can read the code while reuse needs written approval.",
  },
  {
    date: "Dec 3, 2026",
    time: "4:05 pm",
    prompt: "Harden CSV import so invalid files cannot produce confident but incorrect numbers.",
    result:
      "Headers normalize, the eleven required columns are enforced, duplicate months and blank required cells are rejected with the row and column named, and ten fixtures cover the common export formats.",
  },
  {
    date: "Dec 3, 2026",
    time: "4:09 pm",
    prompt:
      "Written permission to use the benchmarks has been granted. Restore the benchmark bands.",
    result:
      "Peer bands came back on with Benchmarkit attribution, and the license note records the written permission.",
  },
  {
    date: "Dec 3, 2026",
    time: "4:11 pm",
    prompt:
      "Here's the final text, as version 1.1. It reflects the BS-008 changes: fonts are self-hosted, the browser privacy signal is honored, and the EU sections are added.",
    result:
      "Fonts load from the site itself so no page asks a third party, the browser privacy signal is honored, every page sends security headers, and a /privacy page carries the policy.",
  },
  {
    date: "Dec 3, 2026",
    time: "4:43 pm",
    prompt:
      "Match the walkthrough button to the 15-minute booking page and keep me as the contact.",
    result:
      "Booking and information-request buttons match the supplied destinations, with Sheena as the contact.",
  },
  {
    date: "Dec 3, 2026",
    time: "4:43 pm",
    prompt: "Present the calculator under my name. Keep Sharc AI, Inc. as the owner and operator.",
    result:
      "The presentation follows Sheena's name, while the policy names Sharc AI, Inc. as the operator and Sheena as the builder. Benchmark comparisons also follow each metric's direction.",
  },
  {
    date: "Dec 3, 2026",
    time: "4:47 pm",
    prompt:
      "Improve search visibility and update the secondary addresses to calc.sharc.ai and saascalc.sheenaweinberg.com.",
    result:
      "Keyword research found about 260 searches a month for NRR calculator, the Retention page was retitled for it, the old addresses were confirmed as permanent redirects, and crawler rules were pointed at the live address.",
  },
  {
    date: "Dec 3, 2026",
    time: "5:55 pm",
    prompt:
      "State that the tool is intended for US users and apply the supplied privacy-policy amendment.",
    result:
      "The footer states the intended US audience, and the policy includes the supplied effective date, retention wording and transfer safeguards.",
  },
  {
    date: "Dec 3, 2026",
    time: "10:05 pm",
    prompt:
      "Confirm successful CSV imports with the company name. For rejected files, explain the errors using validation rules and let users edit cells instead of reuploading.",
    result:
      "A successful import confirms with the company name and months loaded, and a rejected file opens an editable grid where the bad cells are fixed in place, explained by the same validation rules, with no AI.",
  },
];
