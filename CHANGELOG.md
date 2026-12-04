# Changelog

Semantic versioning. Any formula change is a major version with a note on what changed and why.

## 1.0.0 (unreleased)

- Landing page: the headline now leads with "Find where your SaaS growth is leaking." followed by the free Sharc demo, Why it matters, How it works, What you'll see, the free and anonymous note, and a single "Run my analysis" call to action into Inputs. The input list names the fields the calculator actually asks for: monthly ARR moves, customer counts, revenue and costs, spend by function and by resource class, headcount, and cash over thirteen months.
- Dashboard sizing: tablet navigation no longer consumes a sidebar, header controls align in a phone grid, tiles choose columns from available space, metric notes stay below values, and dense charts scroll within their own panels rather than squeezing labels. No calculation changes.
- BS-014: replaced the dated prompt log with the supplied six-stage teaching method at /how-it-was-built, including principles, example prompts, stage checks, change requests and review lessons. Neutral, image-free page with a desktop review table and phone cards. The old /how-i-built-it address redirects 301; header, homepage, About and sitemap use the new address.
- Build story discovery: the story page is now linked from the page header on every marketing page and named in a line under the GitHub note on the landing page, in addition to the footer and About links. A test checks the header and footer links separately.
- Build story: a public /how-i-built-it page lists 20 entries adapted from the project chat, each with what it produced. Prompts are lightly edited for length and clarity, related requests are combined, and personal contact details and private notes are excluded. The page labels them as edited rather than verbatim quotes. Linked from every footer and the About page, and opted into the sitemap.
- Addresses: the crawler rules now name the sitemap on www.saascalc.sheenaweinberg.com instead of the retired babysharc address, and the sitemap route shares the page metadata's site address constant (decision 30). calc.sharc.ai, www.calc.sharc.ai and saascalc.sheenaweinberg.com were confirmed to redirect 301 to the primary address.
- BS-013: the policy (v1.6), README and docs name Sharc AI, Inc. as operator with Sheena as builder (decision 28). Cookie and anonymous usage wording updated. Benchmark tags read Better or Worse than median, and median comparisons follow each metric's direction (longer or shorter for CAC payback, higher or lower for cost and ratio metrics). The under-$5M ARR-per-employee p25 is left empty (decision 29) and the license note records the granted permission. Internal component and constant names no longer say Sharc.
- Policy v1.5: all bracketed placeholders are resolved. Effective December 3, 2026; hosting request logs are retained up to 90 days subject to Trust Center confirmation; usage and error retention criteria and the SCCs plus UK Addendum transfer safeguards are stated. Decision 27 records that no EU representative is appointed and the question remains open with the attorney.
- Policy v1.4: the calculator states that it is intended for users in the United States, in the policy and in the site footer. The EEA, UK, and Switzerland legal-basis and rights sections are unchanged. Decision 26.
- Personal project: the calculator is operated by Sheena Weinberg, with Sharc as a credit only. Upgrade blocks and prompts now say "Book time with Sheena", sharc.ai links are removed, the site address is www.saascalc.sheenaweinberg.com, and the policy is version 1.3.
- BS-009: Off-app Sharc booking and info-request actions use fixed UTM campaign parameters and placement-only analytics, with dismissible prompts after successful own-data imports and Board Summary copy or download. No contact details, company names, figures, or other user input enter the URLs. The privacy policy describes the optional off-app handoff. Decision 25 records the approach because BS-008 already used decision 24. The Reevo booking URL and information request form are configured, the button says 15 minutes to match the booking page, and Sheena Weinberg answers requests within one business day; a named backup responder for a full-time role remains open.

- Data and Security Policy v1.1 at /privacy, rendered from src/content/privacy-policy.md; SECURITY.md carries its reporting section word for word.

- BS-008: Inter is self-hosted and no page requests Google domains; app analytics events are skipped when the browser sends Global Privacy Control; security headers and a report-only content security policy on every response; unused sidebar component removed; error-report privacy test; new /privacy page (version 1.0, draft) linked from every footer and the README; SECURITY.md added. Decisions 22 to 24.

- Peer benchmarks on: Benchmarkit granted written permission, so the licensed bands are restored and shown by default with source attribution (decision 21).

- Source-available. All rights reserved; reuse requires written approval.
- BS-007: CSV import normalizes headers (case, spaces, hyphens, byte-order mark), requires the core columns, rejects duplicate months and blank required cells with the row, column and value named, reports blank optional cells set to 0, and accepts quoted numbers, thousands separators, $, accounting negatives, semicolon files and the month formats YYYY-MM, YYYY-MM-DD, Jan 2026, January 2026 and 1/2026. Adding a month that already exists is blocked. Ten CSV fixtures cover each case (decision 20). Decisions 18 and 19 record the license and rename. Per-employee formulas now say "average of monthly ending FTE over the window" (wording only; math unchanged). The input_changed event fires once per edited cell on blur. Privacy wording reads "Your numbers never leave your browser."

- Company label on every calculator screen: the selected example or the uploaded company name now shows at the top right of each screen, including Overview, and follows the example switch and the Inputs company-name field. The landing and About pages stay free of it.

- License: MIT removed; the code is all rights reserved and reuse requires written approval (README and landing page).
- GitHub access framing: the landing page now says the repository is there for transparency and that using its contents requires approval, replacing the earlier "open for review and direct use" wording.

- BS-006: Amended decision 13's permission-dependent repository policy, replaced the benchmark-derived test band with synthetic 1.0/2.0/3.0 values, documented ARR chaining with decision 17 and an Inputs warning tooltip, added consistent partial-period notes, and made zero/negative burn display "Cash-flow positive" with its existing reason. Added Stillwater and Copperline CSV fixtures with all ticket assertions, the uploaded Larkspur import baseline, and partial-period regressions. The amended ticket takes precedence over the older expected-results.md for Stillwater's carried-forward ending ARR ($2,805,000) and annualized LTV ($11,161).

- Peer benchmark suppression: metric tiles, the About page and the glossary page show only "Peer benchmarks coming soon", with no vendor name and no external benchmark links. The interactive benchmarks URL is removed from the code.

- Renamed the tool to Sheena's SaaS + AI Efficiency Calculator across pages, navigation, metadata and summary exports; retained the supplied shark icon and existing URLs.

- BS-005: Baby Sharc naming, final-domain canonical and share URLs, supplied brand share image at /og-image.png, pending-peer-benchmarks disclaimer, renamed repository link, and verified existing Sharc upgrade placements. Shared opportunity/read/watch-item thresholds include magic number below 0.75 (severe below 0.5); methodology and Larkspur tests updated. Decisions 15 and 16 added, 301 redirects verified, badge hidden. Benchmark history exposure remains an owner action, recorded in decision 13.

- BS-003: Exact positioning copy on Overview with a saved, collapsible introduction; Sharc upgrade links below the tiles, beside CSV import, and in Board Summary including Markdown and PDF exports; shared preview footer and README live-data section. Optional click analytics send only placement enums. See decision 14.
- First release: ARR bridge, retention, unit economics, efficiency and cash, resource mix and AI, board summary, CSV import and export.
- Benchmark bands built in and hidden pending Benchmarkit permission.
- BS-002: `benchmarks.json` replaced with a null placeholder (license PENDING); tiles show a "Peer benchmarks coming soon" link to the Benchmarkit interactive benchmarks; reads and board summary carry no position phrases. See decision 13.
