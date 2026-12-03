# Decisions

Seeded December 1, 2026.

| # | Decision | Rationale | Alternatives considered |
| --- | --- | --- | --- |
| 1 | Churn counted at notice | Shows risk as soon as it is known | At contract end |
| 2 | CAC payback: gross-margin-adjusted, prior-period S&M, New + Expansion ARR | Widely recognized; matches primary benchmark basis | Net new ARR basis; unadjusted revenue |
| 3 | Blended S&M in v1 | Most early-stage companies do not split S&M by motion | New-logo vs. expansion split (v2) |
| 4 | Keep LTV and LTV:CAC in v1 | Widely requested; caveated with T12M churn | Drop as noisy for early stage |
| 5 | SBC shown separately, excluded from fully loaded cost | Distorts early-stage cost comparisons | Include at grant-date value |
| 6 | Resource mix denominator is total spend, including cost of revenue | Product AI and hosting are real resource choices | Opex only |
| 7 | One primary benchmark dataset by ARR stage (Benchmarkit 2026); AI metrics stay Framework | Consistent bands; transparent sourcing | Blending multiple surveys |
| 8 | Add Other as a fifth resource class | Paid media, facilities, and travel fit no other class | Fold into Systems |
| 9 | GRR and NRR use a T12M approximation, labeled | Inputs are aggregate | Require customer-level data at launch |
| 10 | Board summary in v1, deterministic by design | Board narrative is the core differentiator; deterministic text is auditable | AI-generated narrative; defer to v2 |
| 11 | Personal brand (sw blue, Inter) on metrics.sheenaweinberg.com | Builds personal credibility | Sharc brand |
| 12 | CAC payback lever compares a 10% relative gross margin gain with a 10% S&M efficiency gain | Deterministic and auditable | Point-based margin change |
| 13 | **Decision 13 (amended December 1, 2026):** Benchmark bands are hidden and the current repo holds no Benchmarkit figures. The figures were included in the initial build commit (`1254959`) and removed in BS-002 (`db937b2`); they remain in git history. Permission was requested from Benchmarkit on December 1, 2026. If granted, no action is needed. If declined, publish a fresh repository from the current clean version and archive the old one before confirming removal to Benchmarkit. | The report is all rights reserved | Publish now and remove if asked; open sources such as SaaS Capital |
| 14 | Upgrade path points to Sharc, the product, and never to personal consulting services. | It keeps a clean sales path while the tool doubles as a portfolio piece during the job search. | "Reach out to Sheena for services and subscription info." |

| 15 | Final domain is babysharc.sharc.ai; babysharc.sheenaweinberg.com redirects (301). Amends decision 11. | Sharc is the upgrade path, and the product-branded domain supports it. | Personal-domain primary |
| 16 | Add rule-based "Top efficiency opportunities," deterministic, with shared thresholds. | It turns metrics into action for free users, while allocation logic stays in Sharc. | Separate thresholds or AI-generated advice |
| 17 | ARR is carried forward from month one; later beginning-ARR entries are checked, not used. | One consistent ARR series, with breaks surfaced as warnings instead of silently changing results. | Restate ARR at each typed beginning value. |
| 18 | The code is source-available, all rights reserved; reuse requires written approval. It replaces the MIT license. | Protects Sharc's methods while keeping the code visible for transparency. | MIT open source |
| 19 | The product is renamed "Sheena's SaaS + AI Efficiency Calculator," keeping the shark artwork and the babysharc.sharc.ai domain. It amends decision 12. | Reduces trademark exposure to the "Baby Shark" mark while keeping the visual identity. | "Baby Sharc" |
| 20 | CSV import rejects any file that would produce wrong numbers (missing required columns, duplicate months, blank required cells) and accepts common export formats. | A confident wrong number costs more than an error message. | Default missing or blank values to 0 |
| 21 | Benchmarkit granted written permission on December 3, 2026; bands show by default and the figures are restored. Resolves decision 13: no repository history action is needed. | Licensed peer context makes the bands useful | Keep bands hidden |
| 22 | Self-host fonts (Inter from the @fontsource-variable/inter package); no third-party font requests. | Sending visitor IP addresses to a font CDN without consent is an EU risk | Google Fonts |
| 23 | Keep Lovable's cookie-free analytics without a consent banner, and send no app events when the browser sends Global Privacy Control. | It stores nothing on the device and keeps no persistent visitor ID, so no consent is needed for it | Consent banner; analytics off |
| 24 | Security headers on every response from src/server.ts (HSTS, nosniff, referrer policy, permissions policy, X-Frame-Options DENY) and a report-only content security policy limited to the site's own origin. | Lovable's scripts load from the same origin; report-only first avoids breaking the site | public/_headers, which this hosting does not read |
| 25 | BS-009: Leads are captured off-app through Sharc's booking page and info form, linked with UTM parameters and never pre-filled with user data. Contextual prompts appear after own-data import and summary export only, at most once per visit, and can be dismissed. Sheena Weinberg (sheena@sharc.ai) answers booking and information requests within one business day and remains the responder if she takes a full-time role. The button says 15 minutes to match the live booking page. This is numbered 25 because decision 24 was already assigned by BS-008. | Converts engaged users without compromising the privacy promise. | An in-app contact form; an embedded scheduler, which adds third-party scripts and needs content security policy changes |
| 26 | The calculator states that it is intended for users in the United States, in the policy and in the site footer, while the EEA, UK, and Switzerland privacy sections stay in place. Chosen December 3, 2026. | It signals no targeting of the EU market without turning away travelers or users behind VPNs, and the tool already keeps risk low: figures never leave the browser, analytics are cookie-free, and nothing is stored on the device | Geo-blocking EU visitors, which VPNs bypass and which can block traveling US users; leaving the policy silent |

BS-005 redirect verification (December 1, 2026): HTTP HEAD requests to the personal-domain alias and the default hosting address both returned 301 to https://babysharc.sharc.ai/. Lovable controls the redirect status code; the project cannot configure it.
