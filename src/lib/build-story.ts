/**
 * The prompts that built this calculator, in order, with what each one produced.
 *
 * Quoted from the project chat and trimmed for length. Two-part prompts are
 * joined with "then". Personal email addresses and unfilled placeholders are
 * left out on purpose: this page is public.
 */
export interface BuildStoryStep {
  /** Display date, for example "Dec 1, 2026". */
  date: string;
  /** Display time, 12 hour clock, for example "7:56 pm". */
  time: string;
  /** The owner's own words, trimmed. */
  prompt: string;
  /** What the prompt produced in the app. */
  result: string;
}

export const BUILD_STORY: BuildStoryStep[] = [
  {
    date: "Dec 1, 2026",
    time: "7:56 pm",
    prompt: "Baby Sharc",
    result:
      "The build spec arrived as a document with that name on it. One pass produced v1: nine screens, the metrics engine, the Larkspur sample company, CSV import and export, editable inputs, reconciliation checks, a board summary, a glossary, dark mode and a phone layout.",
  },
  {
    date: "Dec 1, 2026",
    time: "8:11 pm",
    prompt: "should there be a landing / about page tho? this just leaps right in",
    result:
      "A landing page at /, the calculator moved to /overview, and an About page covering method, v1 limits and where your data lives.",
  },
  {
    date: "Dec 1, 2026",
    time: "8:20 pm",
    prompt: "remove all but this section + reset design and spacing - wayyyyyy too busy on homepage currently",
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
    prompt: "use these images throughout site and preview thumbnail",
    result:
      "Seven uploaded shark drawings became the header mark, the favicon and the share thumbnail.",
  },
  {
    date: "Dec 1, 2026",
    time: "8:58 pm",
    prompt:
      "Add an in-app feature that lets SaaS operators enter their operating metrics and uses a model to identify likely efficiency opportunities and explain them using AI Gateway. < can't we do this without requiring gateway tho",
    result:
      "A rules-based opportunity finder instead: ten fixed thresholds, cards ranked by how far each number sits past its limit, all in the browser, no AI and no key.",
  },
  {
    date: "Dec 1, 2026",
    time: "9:01 pm",
    prompt:
      "we should include accuracy / validity checks if they upload their own + calc if subtotal or total, then Add a clear warning summary to the reconciliation checks when uploaded data has invalid values, missing months, or totals that don't match their parts.",
    result:
      "Imports skip Total rows, compare uploaded totals against their parts, and the checks box opens with a summary grouped by problem type.",
  },
  {
    date: "Dec 1, 2026",
    time: "9:42 pm",
    prompt: "Add positioning copy and a Sharc upgrade path exactly as written",
    result:
      "One shared copy module, an upgrade block on Overview and at the end of Board Summary including its exports, and a footer line on every screen.",
  },
  {
    date: "Dec 1, 2026",
    time: "9:50 pm",
    prompt: "Review SEO, then Fix the failing issues",
    result:
      "A sitemap generated from the router, crawler rules, and canonical and share URLs aligned to one address.",
  },
  {
    date: "Dec 1, 2026",
    time: "9:59 pm",
    prompt:
      "You know what...lets change the name to Sheena's SaaS + AI Efficiency Calculator. Keep the cute shark logo but drop Baby Sharc",
    result:
      "The name moved into one constant and followed through navigation, page metadata, summary exports and the share image.",
  },
  {
    date: "Dec 1, 2026",
    time: "10:28 pm",
    prompt:
      "you ran the add'l data sets?, then wait couldn't we toggle between all three as examples?",
    result:
      "Stillwater and Copperline became regression fixtures, and a switcher lets visitors flip between a growing company, one with messy data, and a profitable one.",
  },
  {
    date: "Dec 1, 2026",
    time: "11:00 pm",
    prompt:
      "i want to be clear it is for transparency, but right to leverage the contents requires approval, then Replace MIT with approval notice",
    result:
      "The MIT license file was deleted, the project was marked all rights reserved, and the landing page says anyone can read the code while reuse needs written approval.",
  },
  {
    date: "Dec 3, 2026",
    time: "4:05 pm",
    prompt: "CSV import must never show confident wrong numbers",
    result:
      "Headers normalize, the eleven required columns are enforced, duplicate months and blank required cells are rejected with the row and column named, and ten fixtures cover the common export formats.",
  },
  {
    date: "Dec 3, 2026",
    time: "4:09 pm",
    prompt: "OK I got permission to use the benchmarks",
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
    prompt: "Change to 15 minutes, then Keep as me",
    result:
      "Two lead buttons, one to book time and one to request more info, each carrying the placement it was clicked from, with Sheena named as the responder within one business day.",
  },
  {
    date: "Dec 3, 2026",
    time: "4:43 pm",
    prompt: "Personal project (A), then, later the same day, Sharc AI, Inc. as operator",
    result:
      "Both directions were applied in full. The policy now names Sharc AI, Inc. as the operator and Sheena as the builder, and the same ticket fixed benchmark wording so each comparison follows its own metric's direction.",
  },
  {
    date: "Dec 3, 2026",
    time: "4:47 pm",
    prompt: "Get more search traffic, then these are updated to calc.sharc.ai and saascalc.sheenaweinberg.com",
    result:
      "Keyword research found about 260 searches a month for NRR calculator, the Retention page was retitled for it, the old addresses were confirmed as permanent redirects, and crawler rules were pointed at the live address.",
  },
  {
    date: "Dec 3, 2026",
    time: "5:55 pm",
    prompt: "Add a US-only statement, then the amendment that gives each blank its value",
    result:
      "The footer says the tool is intended for users in the United States, and the policy filled every blank: the effective date, how long each kind of data is kept, and the transfer safeguard.",
  },
  {
    date: "Dec 3, 2026",
    time: "10:05 pm",
    prompt:
      "there should be a quick message that informs successful, and the entered company name should appear as well, then idealy allow edit in field vs reupload",
    result:
      "A successful import confirms with the company name and months loaded, and a rejected file opens an editable grid where the bad cells are fixed in place, explained by the same validation rules, with no AI.",
  },
];
