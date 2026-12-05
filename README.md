# IntentDesk

**A verified, read-only payment investigation workspace.**

IntentDesk turns a plain-language payment investigation goal into a short, reviewable workflow, applies it to the actual workspace state, verifies the result independently, and records every action. It is designed to show the difference between an intent layer and a chat overlay: the user sees the plan, the workspace changes, the result is checked, and the receipt remains.

> **Prototype notice:** all payment records are fictional and bundled with the app. There is no payment provider, authentication service, or real customer data.

## Why this exists

A support analyst who needs "today's failed payments grouped by reason, plus a report" normally has to open the payment area, choose a date, apply a status filter, choose a grouping, inspect rows, and prepare an export. IntentDesk compresses that navigation into one request while keeping the analyst in control of the consequential parts.

The product is deliberately narrow. It can read and report. It cannot refund, capture, retry, delete, or change a payment.

## Run locally

Requirements: Node.js 22.18+ and npm.

```bash
npm install
npm run dev
```

Open the printed local URL. The entry flow is:

`landing → demo access → workspace`

## Checks

```bash
npm run typecheck   # strict TypeScript build
npm test            # Vitest domain and workflow tests
npm run lint        # oxlint
npm run build       # production bundle
```

`npm run lint` uses the native oxlint binding. If a machine or application-control policy blocks that binary, run the same source through another approved lint runner; the app build itself does not depend on oxlint.

## Static hosting

The app uses clean paths, so the host must rewrite unknown paths to `index.html`. `public/_redirects` covers Netlify-style hosts and `vercel.json` covers Vercel. For other static hosts, enable the equivalent SPA fallback.

## Demo flow

1. Open the demo workspace.
2. Click **Today’s failures** or enter:
   > Show today's failed payments, group them by reason, and prepare a report.
3. Build the review plan. Inspect the typed actions and capability labels.
4. Run the plan. The filters, table, summary, and group view update.
5. Confirm the verification strip and open the report preview.
6. Export CSV or JSON after the explicit click.
7. Try **Refund request** to see the read-only boundary and an audited denial.
8. Open **Activity** to inspect the ordered audit trail. Try the theme toggle and a narrow viewport.

## What is implemented

- Public landing page with a code-built payment ledger, working method, and explicit operating limits.
- Demo-only access screen; no credentials collected and no authentication claim.
- 34 synthetic payment attempts across statuses, methods, dates, and failure reasons.
- Deterministic intent parser for supported requests, date ranges, searches, payment IDs, report intent, and safe clarifications.
- Typed plan builder and runtime allow-list validation before execution.
- Pre-execution workspace delta showing exactly which filters will change, from current value to proposed value.
- Review, cancel, and run states with keyboard support (`Ctrl/⌘ + Enter`, `Ctrl/⌘ + K`, `Escape`).
- Independent result verification:
  - no false positives;
  - no omitted matches;
  - complete, duplicate-free selection count;
  - group totals reconcile;
  - payment records were not mutated during the read-only run.
- Synthetic report preview with JSON and CSV export.
- Persisted audit trail capped at 60 events, including denied, cancelled, and failed outcomes.
- Clean path routes (`/workspace`, `/activity`) with URL-encoded filters and section deep links.
- Light/dark themes, responsive layout, visible focus, and accessible status messages.
- Workspace motion layer: GSAP entrance and panel transitions, a lazily loaded Three.js ledger plaque, Lenis smooth scrolling, and a complete reduced-motion fallback.
- Domain and routing tests covering parsing, validation, execution, verification, reports, and workflow stages.

## Architecture at a glance

```mermaid
flowchart TD
    A[Request text] --> B[Deterministic parser]
    B -->|supported| C[Typed intent]
    B -->|ambiguous| D[Clarification]
    B -->|mutation language| E[Denied and audited]
    C --> F[Plan builder]
    F --> G[Runtime allow-list validator]
    G -->|allowed| H[User reviews plan]
    G -->|invalid| I[Validation failure]
    H -->|cancel| J[Cancelled and audited]
    H -->|run| K[Executor applies plan]
    K --> L[Independent verification]
    L -->|failed| M[Failed result]
    L -->|passed| N[Verified workspace state]
    N --> O[Report preview]
    O --> P[Explicit export]
    P --> Q[Audit trail]
```

The parser, validator, executor, filters, verification, and report builder are pure TypeScript functions. React owns the page state and renders the workspace. No model call, backend, API key, payment provider, or network request is required for the core demo.

## Project map

```text
intentdesk/
├── docs/                    Product, architecture, requirements, demo, spec, plan
├── public/                  Static assets
├── src/
│   ├── app/                 App composition, routing, theme, storage, UI
│   │   └── workspace/       Ledger table, intent panel, audit trail
│   ├── data/                Synthetic payment dataset
│   ├── features/intent/     Parse, plan, validate, execute, describe
│   ├── features/payments/   Date ranges, filtering, verification, reports
│   ├── lib/                 Formatting, downloads, clipboard
│   ├── types/               Shared domain types
│   └── main.tsx             Browser entry point
├── tests/                   Vitest suites
├── index.html
├── package.json
└── vite.config.ts
```

## Safety boundaries

- Read/report only. Financial mutations are denied at parse time and again by the runtime allow-list.
- Report export is a separate explicit action from running the workflow.
- Verification can fail the run instead of presenting a bad result.
- Audit history stores only the workflow labels, safe details, capabilities, outcomes, and timestamps.
- Front-end checks demonstrate product behavior; they are not a production security boundary. A real service must enforce authorization on a trusted server.

## Product principles

IntentDesk focuses on the full trust loop, not just the request: interpret the goal, generate a reviewable workflow, validate permissions, execute against application state, verify the result, handle failure clearly, and keep an auditable action history.

| Principle | Where it shows |
|---|---|
| Review before execution | Typed plan panel, capability labels, workspace delta, and cancel |
| Least privilege | Runtime read/report allow-list; mutation requests denied and audited |
| Independent verification | Recompute selection, omissions, duplicates, group totals, read-only integrity |
| Honest failure | Clarification, denial, cancellation, validation failure, verification failure |
| Durable evidence | Timestamped audit trail persisted locally and capped |
| Product craft | Ledger-room workspace, responsive layout, themes, keyboard paths |

## Documentation

- [Product brief](docs/PRODUCT_BRIEF.md)
- [Specification](docs/SPEC.md)
- [Build plan](docs/PLAN.md)
- [Technology stack](docs/TECH_STACK.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Requirements and acceptance criteria](docs/REQUIREMENTS.md)
- [Implementation guide](docs/IMPLEMENTATION_GUIDE.md)
- [Demo script](docs/DEMO_SCRIPT.md)
- [Project notes](docs/PROJECT_NOTES.md)
- [Research notes](docs/RESEARCH.md)
- [Plan 2.0 and submission checklist](docs/PLAN_2.0.md)
- [Submission assets](docs/submission/)

## Data and privacy

All records are synthetic and bundled. Demo access does not create an account. Audit events and theme preference use browser localStorage. Do not enter real payment credentials, personal information, or confidential business data. The app does not send request text to an external service.

## Limitations and next steps

- The parser is a deterministic supported subset, not general natural-language understanding.
- All data and permissions are client-side; production authorization belongs on a server.
- Audit history is local to one browser and can be cleared.
- Static deployment configuration is present; the final public redeploy and walkthrough video are still to be completed.
- A production version would need a narrow server API, tenant authorization, real payment-provider controls, retention policy, and monitoring. None of that is claimed by this frontend-only prototype.

## License

No license has been selected yet. Do not assume the project is open source until a license is added.
