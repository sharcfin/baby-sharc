# Sheena's SaaS + AI Efficiency Calculator

![test](https://github.com/sharcfin/baby-sharc/actions/workflows/test.yml/badge.svg)

Turn 12 months of SaaS operating data into the ARR bridge, retention, unit economics, efficiency, and resource-mix metrics, each with a plain-language read. Live: https://babysharc.sharc.ai.

![Overview](public/og-image.png)

## Why it exists

Most SaaS dashboards measure revenue. This one also measures how revenue gets produced: the balance of people, AI, and systems behind every dollar. It shows where spend goes by resource class and how much gross margin product AI takes, next to the classic SaaS metrics.

## What it measures

Growth, Retention, Unit economics, Efficiency and cash, Resource mix and AI, and a Board summary. Definitions: [docs/glossary.md](docs/glossary.md).

## Run it on live data

**Want this running on your live data?**

This free version runs on numbers you enter or upload. Sharc connects the same metrics, benchmarks, and board summary directly to your accounting system, CRM, and reporting tools, keeps them current automatically, and sets it all up with your team.

[See Sharc →](https://sharc.ai)

## Point of view

- Churn counted at notice.
- CAC payback is gross-margin-adjusted, on prior-quarter S&M.
- Stock-based compensation is shown separately.
- Peer benchmarks come from Benchmarkit 2026, used with written permission; Framework metrics have no public benchmark.

## Privacy

Runs entirely in the browser. Your numbers never leave your browser. Full policy: [babysharc.sharc.ai/privacy](https://babysharc.sharc.ai/privacy). Security reports: see [SECURITY.md](SECURITY.md).

## Built with

Built with Lovable (prompt-to-code), TypeScript, React, Recharts. Product design, metric definitions, and data model by Sheena Weinberg.

## Run locally

```
bun install
bun run dev
bun run test
```

Data format: one row per month, columns as in [public/larkspur-sample.csv](public/larkspur-sample.csv).

## Sources and license

Benchmarkit 2026 B2B SaaS & AI-Native Metrics (used with written permission). See [docs/BENCHMARKS.md](docs/BENCHMARKS.md). Copyright (c) 2026 Sheena Weinberg. All rights reserved. The code is public for transparency only; copying, modifying, or reusing it requires written approval. Contact: [sheenaweinberg.com](https://sheenaweinberg.com).
