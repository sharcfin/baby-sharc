<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## Project rules

- v1 is browser-only: no backend, database or API keys. User inputs live in localStorage via `src/state/app-state.tsx`. Why: numbers never leave the user's device.
- All metric math lives in `src/lib/metrics.ts` (pure, one function per metric); formula text lives only in `src/lib/definitions.ts`. Why: one auditable source.
- Label partial trailing results in the metric engine, and aggregate-only results in the report; preserve annualized notes through derived metrics. Why: tiles and exports use the same period semantics.
- `docs/glossary.md` and `src/test/fixtures/larkspur-board-summary.md` are generated from the code and checked by tests; update them deliberately when formulas or read templates change. Why: word-for-word match.
- Reads and the board summary are deterministic templates in `src/lib/report.ts` and `src/lib/boardSummary.ts`; no AI calls. Why: auditable text.
- Benchmark bands are gated by `SHOW_BENCHMARKS`, on by default; `VITE_SHOW_BENCHMARKS=false` hides them. Why: Benchmarkit granted written permission on December 3, 2026.
- Larkspur expected values in `src/test/metrics.test.ts` come from the build spec; never edit them to make code pass.
- No em dashes in copy, comments or docs.

- Keep the landing introduction independent of calculator state, with calculator controls and benchmark disclaimers restricted to other pages. Why: the homepage stays uncluttered without changing the tool.

- Use native visitor analytics for page views and calculator-action events sent only through track() in src/lib/analytics.ts (skips when Global Privacy Control is on); register closed event schemas and send only action enums and sample-status booleans. Why: avoid duplicate page views and keep company inputs out of analytics.

- Serve uploaded brand imagery through asset pointers, keep the favicon as a small public raster, serve the current branded share thumbnail at public/og-image.png for its stable public URL, and set absolute self-referencing URLs through leaf pageHead metadata. Why: consistent branding without duplicate head tags or bulky repository images.
- Share the display name from src/lib/brand.ts across metadata and deterministic summary copy. Why: renaming the tool stays consistent without changing addresses or browser storage.
- All opportunity, read and board watch-item thresholds come from src/lib/thresholds.ts, not AI or benchmark bands. Why: deterministic, private, and usable before benchmark permission.
- Share positioning constants in src/lib/positioning.ts between UI and deterministic summary exports, and keep the Overview intro preference in its own versioned localStorage key. Why: copy stays consistent and resetting the intro cannot erase company inputs.
- Derive sitemap URLs from required staticData.sitemap decisions using src/lib/sitemap.ts and the sitemap server route; omit lastmod unless a page has an authoritative content timestamp. Why: new routes make explicit public-discovery decisions without exposing browser inputs or inventing modification dates.
- Built-in example companies live in src/lib/samples.ts (CSV copies in src/data); the chosen example is its own localStorage key and switching never touches own data. Why: visitors compare scenarios without risking their inputs.

- CSV import rejects files that would yield wrong numbers (missing required columns, duplicate months, blank required cells); only optional columns default to 0, with a note. Why: a confident wrong number costs more than an error message.
- Rejected CSV repairs stay in component memory and pass through the existing parseCsv validator before replacing company data. Why: editing cannot bypass import rules or send inputs off-device.
- Device storage is limited to the saic: localStorage keys; add no cookies or other storage without revisiting BS-008. Why: strictly necessary storage needs no EU consent.
- Fonts are self-hosted and no page loads third-party resources; security headers live in src/lib/security-headers.ts. Why: no visitor IP transfers and a same-origin CSP.
- The policy text lives only in src/content/privacy-policy.md; SECURITY.md is its reporting section, checked by a test. Why: one source for published privacy claims.

- The calculator is owned and operated by Sharc AI, Inc. and presented under Sheena Weinberg's name: calls to action book time with Sheena, and no Sharc sales path or sharc.ai link appears in the app. Why: owner decision on December 3, 2026 (company ownership for IP and liability, personal presentation).
- Benchmark bands may lack a p25 (null in src/data/benchmarks.json); median comparisons in reads use literal direction words per metric. Why: never state a figure the source does not show, or a sentence that contradicts its numbers.
- The public build method uses static teaching content in src/lib/build-method.ts and a neutral shell at /how-it-was-built; /how-i-built-it redirects 301 and is excluded from the sitemap. Why: teach a reusable process while preserving old shared links.
- Dashboard tile columns follow available content width through the shared metric-grid rule; dense charts scroll within ChartPanel. Why: sidebar and opportunity panels must not squeeze values or chart labels on smaller screens.
