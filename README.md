# IntentDesk

**A verified, read-only payment investigation workspace.**

IntentDesk turns a plain-language payment investigation goal into a short, reviewable workflow, applies it to the actual workspace state, verifies the result independently, and records every action. It is designed to show the difference between an intent layer and a chat overlay: the user sees the plan, the workspace changes, the result is checked, and the receipt remains.

> **Prototype notice:** all payment records are fictional. The workspace ships with a local read-only Node/SQLite API and a bundled fallback ledger, so the demo still works when the API is offline. There is no payment provider, authentication service, or real customer data.

## Why this exists

A support analyst who needs "today's failed payments grouped by reason, plus a report" normally has to open the payment area, choose a date, apply a status filter, choose a grouping, inspect rows, and prepare an export. IntentDesk compresses that navigation into one request while keeping the analyst in control of the consequential parts.

The product is deliberately narrow. It can read and report. It cannot refund, capture, retry, delete, or change a payment.

## Run locally

Requirements: Node.js 22.18+ and npm. The submission uses two local packages. The
frontend lives in this repository; the API lives in a separate companion repository
(public URL pending publication).

| Package | Location | Purpose |
|---|---|---|
| Frontend | this repository | React workspace, fallback ledger, reports, UI |
| API | `../spectov-backend` locally | Express + SQLite read-only payment and audit API |

Clone the companion API repository beside this checkout as `spectov-backend`, then start
the API first:

```bash
cd ../spectov-backend
npm install
npm run dev
```

Then start the frontend in a second terminal:

```bash
npm install
npm run dev
```

Open the printed local URL. The entry flow is:

`landing → demo access → workspace`

The frontend defaults to `http://127.0.0.1:8787` and shows **API connected** or
**Local fallback** in the workspace header. Set `VITE_API_BASE_URL` to point at a
different API origin.

## Checks

Frontend:

```bash
npm run typecheck   # strict TypeScript build
npm test            # 14 Vitest domain and workflow tests
npm run build       # production bundle
npm run lint        # oxlint (native binding blocked on some Windows policies)
```

API:

```bash
cd ../spectov-backend
npm run typecheck   # strict TypeScript
npm test            # 9 API integration tests
npm run build       # compile to dist/
```

`npm run lint` uses the native oxlint binding. If a machine or application-control policy blocks that binary, run the same source through another approved lint runner; the app build itself does not depend on oxlint.

## Hosting

The frontend uses clean paths, so the host must rewrite unknown paths to `index.html`.
`public/_redirects` covers Netlify-style hosts and `vercel.json` covers Vercel. For
other static hosts, enable the equivalent SPA fallback.

The API can run on any Node 22.5+ host with a writable SQLite file. A Dockerfile is
included in the companion API repository. Set `VITE_API_BASE_URL` to the deployed API origin
before building the frontend; without it, the public demo uses the bundled fallback
ledger and the header reads **Local fallback**.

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
- Local Express + SQLite read-only API serving payments, intent parsing, workflow execution, report previews, and session audit events.
- Automatic API fallback: the bundled ledger keeps the demo usable when the API is offline.
- Deterministic intent parser for supported requests, date ranges, searches, payment IDs, report intent, and safe clarifications.
- Typed plan builder and runtime allow-list validation before execution, enforced again server-side.
- Pre-execution workspace delta showing exactly which filters will change, from current value to proposed value.
- Review, cancel, and run states with keyboard support (`Ctrl/⌘ + Enter`, `Ctrl/⌘ + K`, `Escape`).
- Independent result verification:
  - no false positives;
  - no omitted matches;
  - complete, duplicate-free selection count;
  - group totals reconcile;
  - payment records were not mutated during the read-only run.
- Synthetic report preview with JSON and CSV export.
- Session audit trail capped at 60 events, persisted in SQLite by the API and cached in the browser, including denied, cancelled, and failed outcomes.
- Clean path routes (`/workspace`, `/activity`) with URL-encoded filters and section deep links.
- Light/dark themes, responsive layout, visible focus, and accessible status messages.
- Workspace motion layer: GSAP entrance and panel transitions, a lazily loaded Three.js ledger plaque, Lenis smooth scrolling, and a complete reduced-motion fallback.
- Domain and routing tests covering parsing, validation, execution, verification, reports, and workflow stages.

## Architecture at a glance

```mermaid
flowchart TD
    A[Request text] --> B[Express API / deterministic parser]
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
    P --> Q[SQLite audit trail]
    K --> R[(read-only payments)]
    Q --> R
```

The parser, validator, executor, filters, verification, and report builder are shared
TypeScript domain functions. The API owns the SQLite-backed read-only dataset and audit
trail; React owns the page state and renders the workspace. If the API is unavailable,
the same pure functions run against the bundled fallback ledger. No model call, API key,
or payment provider is used.

## Project map

```text
SpectoV/                     frontend
├── docs/                    Product, architecture, requirements, demo, spec, plan
├── public/                  Static assets
├── src/
│   ├── app/                 App composition, routing, theme, storage, UI
│   │   └── workspace/       Ledger table, intent panel, audit trail
│   ├── data/                Bundled fallback payment dataset
│   ├── features/intent/     Parse, plan, validate, execute, describe
│   ├── features/payments/   Date ranges, filtering, verification, reports
│   ├── lib/                 Formatting, downloads, clipboard, API client
│   ├── types/               Shared domain types
│   └── main.tsx             Browser entry point
├── tests/                   Vitest suites
├── index.html
├── package.json
└── vite.config.ts

spectov-backend/             separate companion repository (local path)
├── src/
│   ├── domain/              Shared parser, planner, executor, verifier, reports
│   ├── db/                  SQLite schema, seed, reset
│   ├── services/            Payments, workflows, audit
│   └── http/                Express app, routes, schemas, middleware
├── tests/api.test.ts        9 integration tests
├── README.md
└── Dockerfile
```

## Safety boundaries

- Read/report only. Financial mutations are denied at parse time, by the runtime allow-list, and again by the API.
- The API exposes no endpoint that updates a payment record; `readOnlyCheck` snapshots the table before and after every run.
- Report export is a separate explicit action from running the workflow.
- Verification can fail the run instead of presenting a bad result.
- Audit history stores only the workflow labels, safe details, capabilities, outcomes, and timestamps.
- The local API is a demonstration boundary, not production authorization. A deployed production system still needs real authentication, tenant isolation, provider controls, retention, and monitoring.

## Product principles

IntentDesk focuses on the full trust loop, not just the request: interpret the goal, generate a reviewable workflow, validate permissions, execute against application state, verify the result, handle failure clearly, and keep an auditable action history.

| Principle | Where it shows |
|---|---|
| Review before execution | Typed plan panel, capability labels, workspace delta, and cancel |
| Least privilege | Runtime read/report allow-list; mutation requests denied and audited |
| Independent verification | Recompute selection, omissions, duplicates, group totals, read-only integrity |
| Honest failure | Clarification, denial, cancellation, validation failure, verification failure |
| Durable evidence | Timestamped audit trail persisted in SQLite and capped |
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
- Local API README: `../spectov-backend/README.md` (separate repository; public URL pending)

## Data and privacy

All records are synthetic. The local API stores payments and session audit events in a
SQLite file; the browser keeps a cache and the theme preference in localStorage. Demo
access does not create an account. Do not enter real payment credentials, personal
information, or confidential business data. Request text is sent only to the configured
local API origin (`VITE_API_BASE_URL`), never to a model or payment provider.

## Limitations and next steps

- The parser is a deterministic supported subset, not general natural-language understanding.
- The API is local/demo-scoped; production authorization, tenant isolation, and provider controls are not implemented.
- Audit history is scoped to a browser session and capped at 60 events.
- The public site is deployed and verified signed out; it uses the bundled fallback until a deployed API URL is configured.
- A production version would add real authentication, tenant authorization, payment-provider controls, retention policy, and monitoring. None of that is claimed by this prototype.

## License

No license has been selected yet. Do not assume the project is open source until a license is added.
