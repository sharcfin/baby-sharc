# Data and Security Policy

**Sheena's SaaS + AI Efficiency Calculator**
Version 1.6 · Effective December 3, 2026 · Applies to www.saascalc.sheenaweinberg.com and the calculator's public source code.

## Summary

Your numbers never leave your browser. The calculator runs entirely on your device: there is no account, no server-side database, and no upload of the figures you enter or import. We collect anonymous usage and performance data, such as pages viewed, referrer, country, and device type, with no cookies or persistent identifiers. It never includes your figures, company name, or file contents. You can erase everything the calculator stores at any time.

## Who is responsible

The calculator is built by Sheena Weinberg and operated by Sharc AI, Inc. ("we"), Austin, Texas, USA. For privacy questions or requests, email security@sharc.ai.

The calculator is intended for users in the United States. It is not offered as a product or service to people outside the United States, and we do not target them. If you use it from another country, this policy still describes what we do with your data.

## What the calculator handles

Everything you enter is stored in your browser's local storage on your own device, under keys beginning with `saic:`. Only someone using your browser profile can see it. We cannot see or access it.

| Data | Where it lives | Who can see it | How long it stays |
| --- | --- | --- | --- |
| Financial figures you enter or import (ARR, revenue, spend, cash, headcount, customers) | Your browser's local storage | You, on that device and browser | Until you reset, clear your browser storage, or remove the browser |
| Company name you type | Your browser's local storage | You | Same as above |
| CSV files you import | Read in your browser and converted to figures; the file itself is never stored or sent | You | Discarded after import |
| Settings: ARR stage, selected sample company, theme, intro preference, Sharc prompt dismissals | Your browser's local storage | You | Until you clear your browser storage |
| Board summary and CSV exports | Generated in your browser and saved wherever you choose | You, and anyone you share the file with | Under your control |

The calculator itself sets no cookies. Our hosting provider sets one strictly necessary cookie to deliver the site securely. Local storage is used only to keep the data and settings you entered, which the tool needs in order to work. The hosting cookie makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days.

## What leaves your browser

The calculator itself sends three kinds of requests from your device. None of them contain your figures, company name, or file contents.

| What | Sent to | Contains | Why |
| --- | --- | --- | --- |
| Page requests | Our hosting provider, Lovable | Standard web request data: the page requested, your IP address, browser type | To deliver the site and keep it secure |
| Anonymous usage events | Lovable's built-in analytics | The pages visited, where you came from, your country, browser, operating system and device type, time on page, page speed, errors, clicks, calculator action names (for example, `csv_imported` or `summary_downloaded`) with whether you were viewing sample data or your own, and outbound booking and note action names with their placement. No cookies, nothing stored on your device, no IP address kept, no persistent identifier. | To understand which features are used |
| Error reports | Lovable's error reporting | The error message, technical stack trace, and page path | To find and fix bugs |

If your browser sends a Global Privacy Control signal, the calculator sends no usage events. Lovable collects analytics data for us; [Lovable's privacy policy](https://lovable.dev/privacy) explains how it handles it.

If you choose to book a call or request information, you leave the calculator and enter your details on Reevo's booking page or information request form, which process them under their own privacy policies. The calculator never shares your figures with these tools. These optional pages receive only the details you choose to enter there and fixed campaign parameters that identify the link placement; the calculator never pre-fills them with your inputs.

Fonts and all other site files are served from our own domain. Links to the booking page, the contact form, and GitHub take you to those sites, which have their own policies.

## What we never do

- Send your figures, company name, or files to any server.
- Require an account, email address, or login to use the calculator. Booking and info requests are optional and happen on separate pages.
- Use advertising trackers, sell data, or share it with data brokers.
- Send your data to an AI model. Every calculation, read, and board summary is produced by fixed rules running in your browser.
- Combine usage events with any other information to identify you.

## Legal basis

For visitors in the European Economic Area, the United Kingdom, and Switzerland:

- **Hosting, security, and error reports:** our legitimate interest in delivering a working, secure site.
- **Anonymous usage events:** our legitimate interest in understanding which features are useful, limited to cookie-free events with no stored identifiers.
- **Data you enter:** stays on your device; we do not process it.

## Retention

- Hosting request logs: up to 90 days, under our hosting provider's standard log retention.
- Usage events and error reports: kept only as long as needed to understand feature use and to diagnose and fix errors, under our hosting provider's retention schedule, and deleted or de-identified after that. Detailed analytics: 90 days; daily summaries: one year.
- Your figures and settings: stored only in your browser; we never receive them. They stay until you reset the calculator or clear your browser storage.

## International transfers

Our hosting provider, Lovable, and its subprocessors may process request data in the United States. These transfers are protected by the European Commission's Standard Contractual Clauses and the UK Addendum, as set out in Lovable's Data Processing Agreement. A list of Lovable's subprocessors is available at [trust.lovable.dev/subprocessors](https://trust.lovable.dev/subprocessors).

## Your rights

Depending on where you live, you may have the right to access, correct, delete, or restrict the processing of personal data we hold about you, to object to processing based on legitimate interests, and to data portability. Because your figures never leave your device, the only personal data we may hold is the request, usage, and error data described above. To make a request, email security@sharc.ai. If you are in the EEA, UK, or Switzerland, you also have the right to lodge a complaint with your local data protection authority.

## Your controls

- **Erase your data:** on the Inputs screen, choose **Reset to sample**. This replaces your figures with the sample company. To remove every setting as well, clear this site's data in your browser settings.
- **Keep nothing at all:** use a private or incognito window. Your entries disappear when you close it.
- **Take your data with you:** **Export CSV** on the Inputs screen saves your figures as a file on your device.
- **Shared computers:** anyone using the same browser profile can see what you entered. Reset or use a private window when you finish.

## Security practices

| Area | Practice |
| --- | --- |
| Architecture | No backend, database, user accounts, or API keys. With nothing stored on a server, there is no central store of user data to breach. |
| Transport | The site is served only over HTTPS, with strict transport security, clickjacking protection, and a restrictive content security policy. |
| Code transparency | The full source code is public on [GitHub](https://github.com/sharcfin/baby-sharc) so anyone can verify these claims. The code is source-available, all rights reserved; reuse requires written approval. |
| Calculation integrity | Every metric is a documented formula, tested against independently computed expected values for three sample companies. Tests run automatically on every code change. |
| Data validation | Imports are checked before any metric is shown: missing columns, duplicate months, blank required values, and reconciliation gaps are rejected or flagged. |
| Dependencies | Third-party packages are scanned for known vulnerabilities, and high or critical findings are fixed before release. |
| Secrets | The repository holds no credentials. Secret scanning blocks any commit that contains one. |
| Change history | Every change to formulas, data handling, or this policy is recorded in the public changelog and decision log. |

## Service providers

| Provider | Role | What it receives |
| --- | --- | --- |
| [Lovable](https://lovable.dev) | Hosting, cookie-free usage analytics, error reporting | Page requests, anonymous action events, error messages |
| [GitHub](https://github.com) | Public source code hosting | Nothing from the calculator; only visitors who open the repository |
| [Reevo](https://reevo.ai) | Booking time with Sheena and contact requests, used only if you choose to book or request | Only the details you enter on its separate booking page or form; nothing from the calculator |

## Reporting a security issue

If you find a vulnerability, email **security@sharc.ai** with a description and steps to reproduce. Please do not open a public GitHub issue for security problems. We acknowledge reports within 3 business days and share what we found and fixed.

## Changes to this policy

We will update this policy whenever the calculator's data handling changes, record each change in the changelog, and update the version and date at the top. A change that sends any new kind of data off your device will be stated plainly here before it ships.

## Contact

Questions about this policy or your data: **security@sharc.ai**.

*This policy describes the free calculator only. Sharc AI, Inc.'s other products and services are covered by their own agreements.*
