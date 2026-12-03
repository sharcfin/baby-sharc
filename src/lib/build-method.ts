/** Public teaching content from BS-014, independent of calculator inputs. */
export const BUILD_PRINCIPLES = [
  {
    lead: "Define before you build.",
    detail: "Every metric gets one definition and one formula before any code exists.",
  },
  {
    lead: "Prompt from a written spec.",
    detail: "The spec is the source of truth; prompts quote it.",
  },
  {
    lead: "Know the right answers first.",
    detail: "Expected values are calculated independently, before the code is written.",
  },
  {
    lead: "Reject bad data with a clear message.",
    detail: "A confident wrong number does more damage than an error.",
  },
  {
    lead: "Record decisions as they happen.",
    detail: "Every judgment call gets a date, a rationale and the alternatives considered.",
  },
  {
    lead: "Review like an auditor.",
    detail: "Anything untested is unverified, including work the AI produced.",
  },
  {
    lead: "Design privacy into the architecture.",
    detail: "The safest data is data the tool never receives.",
  },
] as const;

export interface BuildStage {
  title: string;
  goal: string;
  workLabel: "Produce" | "Practice";
  description?: string;
  points?: readonly string[];
  example?: string;
  check: string;
}

export const BUILD_STAGES: readonly BuildStage[] = [
  {
    title: "Define the metrics",
    goal: "one agreed meaning for every number the tool shows.",
    workLabel: "Produce",
    description:
      "a glossary with each metric's definition, formula, time period and edge-case rule. Where practitioners disagree, such as whether churn counts at notice or contract end, state the position taken. Tag each metric as Benchmarked (public comparisons exist) or Framework (a stated method with no settled benchmark).",
    example:
      "Draft a glossary for these SaaS metrics. For each: a one-sentence definition, one formula, the period it covers, and what to show when the inputs make it undefined. Flag every metric where common definitions differ and list the options.",
    check:
      "a finance peer reads the glossary and agrees with every formula, or the disagreement is resolved and recorded.",
  },
  {
    title: "Write the build spec",
    goal: "a document detailed enough that someone outside the project could build the tool from it.",
    workLabel: "Produce",
    description:
      "the screens and how users move through them; every input field with its unit; every output mapped to a glossary formula; the summary-text templates; the visual style; the technical constraints (for this tool: no backend, no accounts, data stays in the browser); and an ordered list of build prompts.",
    check:
      "every output traces to a glossary entry, and every open question is listed as a decision to make.",
  },
  {
    title: "Prepare test data and expected answers",
    goal: "correct answers in hand before the code exists.",
    workLabel: "Produce",
    points: [
      "A realistic sample company whose numbers reconcile every month.",
      "Edge-case companies: one struggling (short history, zero new customers, negative margin, deliberate data errors) and one profitable (zero churn, cash-flow positive).",
      "An expected-values table for every metric, calculated independently in a spreadsheet or separate script, never by the code under test.",
    ],
    check:
      "the expected values are reviewed by hand, and each edge-case rule in the spec has a dataset that triggers it.",
  },
  {
    title: "Build in small, ordered steps",
    goal: "each step small enough to review completely.",
    workLabel: "Practice",
    points: [
      "Build the calculation engine and its tests first, the screens second.",
      "Use one prompt per module or screen, pasting the exact spec section it implements.",
      "Review each result against the spec before sending the next prompt.",
      "Handle changes during the build as separate tickets that amend the spec, never as edits to the original spec mid-build.",
    ],
    example:
      "Create the metrics module with one pure, documented function per metric, using exactly these formulas: [glossary section]. Return a reason string when a result is undefined. Add tests asserting every value in this table: [expected values].",
    check: "tests pass, and the output matches the spec section it was built from.",
  },
  {
    title: "Verify",
    goal: "evidence that the numbers are right and the tool fails safely.",
    workLabel: "Practice",
    points: [
      "Automated tests against the expected-values table and every edge-case rule.",
      "Import tests using messy, real-world files: different header styles, quoted numbers with commas, negatives in parentheses, varied month formats, duplicate months, blank cells.",
      "A fresh-eyes code review: formulas compared line by line with the glossary, plus a dependency audit and a secrets scan of the full history.",
      "A review of the live site: the numbers on screen, the wording around them, links, redirects and the shared-link preview.",
    ],
    check: "every finding is fixed or recorded as a known limit.",
  },
  {
    title: "Govern and ship",
    goal: "a release anyone can audit.",
    workLabel: "Produce",
    points: [
      "A methodology document and a dated decision log, versioned with the code.",
      "A changelog following semantic versioning, where any formula change is a major version.",
      "A data and security policy that describes what the tool actually stores and sends, checked against the code.",
      "Security basics: no credentials in the code, dependency scanning, secret scanning, security headers and HTTPS.",
      "A tagged release with notes covering what's included, the point of view, privacy and known limits.",
    ],
    check: "every claim on the site and in the policy can be traced to code, a test or a document.",
  },
];

export const CHANGE_REQUEST_FIELDS = [
  { lead: "Problem:", detail: "what is wrong or missing, with an example." },
  { lead: "Scope:", detail: "the exact changes, with replacement text where wording matters." },
  { lead: "Decision:", detail: "a log entry for any judgment call." },
  { lead: "Acceptance criteria:", detail: "checkable statements that confirm it's done." },
  { lead: "Prompt:", detail: "the instruction given to the AI assistant, quoting the ticket." },
] as const;

export const REVIEW_FINDINGS = [
  {
    happened: "A file with differently styled column headers imported as all zeros, with no error",
    caught: "Import tests with messy real-world files",
    lesson: "Test with the files people actually have, along with clean ones",
  },
  {
    happened: "A repeated month was counted twice, overstating runway by half",
    caught: "A deliberate duplicate in a test file",
    lesson: "Reject data that would mislead; a warning alone is too weak",
  },
  {
    happened: 'A summary said "below the median" for a value above the median',
    caught: "Reading the live site as a user would",
    lesson: "Wording needs review too; a correct number with misleading text still misleads",
  },
  {
    happened:
      "A benchmark value estimated from a partly hidden chart label appeared as the source's figure",
    caught: "Tracing every displayed number back to its source",
    lesson: "Leave a value empty until the source confirms it",
  },
  {
    happened: "The policy described the wrong legal operator after a later decision changed it",
    caught: "Comparing the live policy with the decision log",
    lesson: "When a decision changes, search everywhere it appears",
  },
] as const;
