# Architecture — IntentDesk

## Overview

IntentDesk is a React application with a deterministic TypeScript domain core shared by a local Express + SQLite API and the browser fallback. The API is the primary data and audit source; when it is unavailable, the same pure functions run against the bundled synthetic ledger. Neither path depends on a model, payment provider, or third-party runtime API. That constraint makes the workflow repeatable and keeps the focus on product behavior: intent interpretation, workflow generation, permission validation, execution, verification, failure handling, and auditability.

```mermaid
flowchart TD
    A[Request text] --> B[Express API / parseIntent]
    B --> C{Intent result}
    C -->|intent| D[buildPlan]
    C -->|clarification| E[Ask for a clearer request]
    C -->|denied| F[Read-only denial]
    D --> G[WorkflowPlan]
    G --> H[validatePlan]
    H -->|allowed| I[Review plan]
    H -->|invalid| J[Validation failure]
    I -->|cancel| K[Audit cancellation]
    I -->|run| L[executePlan with fresh snapshot]
    L --> M[Workspace state]
    L --> N[Verification checks]
    N -->|pass| O[Verified result]
    N -->|fail| P[Failed outcome]
    O --> Q[Report preview]
    Q --> R[Explicit JSON or CSV export]
    K --> S[(SQLite audit_events)]
    L --> S
    F --> S
    R --> S
    L -. API offline .-> T[Bundled fallback ledger]
    T --> M
```

## Module map

```text
src/
├── app/
│   ├── App.tsx                  page routing, theme, global shortcuts
│   ├── LandingPage.tsx          public product page
│   ├── AccessPage.tsx           demo-only entry
│   ├── Workspace.tsx            workspace orchestration and state
│   ├── BrandMark.tsx            static ID monogram logo
│   ├── ErrorBoundary.tsx        render failure fallback
│   ├── routing.ts               URL path <-> filters/section
│   ├── storage.ts               validated audit persistence
│   ├── theme.ts                 theme preference
│   ├── useCountUp.ts            reduced-motion-aware figures
│   ├── app.css                  complete design system
│   └── workspace/
│       ├── WorkspaceHeader.tsx  brand, section nav, theme, exit
│       ├── PaymentsPanel.tsx    filters, groups, ledger, verification
│       ├── IntentPanel.tsx      request, plan, report, export
│       ├── AuditTrail.tsx       ordered audit events
│       ├── TiltCard.tsx         GSAP pointer tilt for metric cards
│       ├── LedgerStack3D.tsx    lazy Three.js ledger plaque
│       ├── workflowStage.ts     describe/review/run stage model
│       └── ...                  small UI primitives
├── data/
│   └── payments.ts              34 synthetic records + demo snapshot
├── features/
│   ├── intent/
│   │   ├── parseIntent.ts       supported grammar and boundaries
│   │   ├── buildPlan.ts         typed plan construction
│   │   ├── validatePlan.ts      runtime allow-list and shape checks
│   │   ├── executePlan.ts       apply plan, verify, produce audit
│   │   └── describePlan.ts      human-readable plan/report copy
│   └── payments/
│       ├── dateRange.ts         day/last/range/all resolution
│       ├── filterPayments.ts    filtering, grouping, verification
│       └── buildReport.ts       verified report + JSON/CSV
├── lib/
│   ├── api.ts                   typed client + offline fallback
│   ├── download.ts              blob download, clipboard fallback
│   └── format.ts                currency/number/time formatting
├── types/
│   └── domain.ts                shared domain contracts
└── main.tsx                     browser entry
```

The companion `../spectov-backend` repository uses the same domain functions behind
Express routes and a `node:sqlite` store. It is published separately from the frontend
repository. Its module map adds `domain/`, `db/`, `services/`, and `http/`;
`tests/api.test.ts` covers the read-only routes.

Domain modules are pure functions wherever practical. React owns orchestration, view
state, browser cache, and rendering. The API owns SQLite payments and session audit events.
The UI does not reimplement filtering or verification rules.

## Domain contracts

- `Payment` — synthetic ID, customer, createdAt, status, method, amount, failure reason.
- `DateRange` — discriminated union: `day`, `last`, `range`, `all`.
- `InvestigationIntent` — date range, status filter, group field, optional search, report intent, assumptions.
- `WorkflowAction` — discriminated union for date, status, group, search, report.
- `WorkflowPlan` — ordered actions, read-only capability, summary.
- `PlanValidation` — allowed plan or structured failure.
- `ExecutionResult` — workspace state, report readiness, verification checks, safeguards, stages.
- `VerificationCheck` — label, detail, passed.
- `InvestigationReport` — constraints, verification, aggregates, rows.
- `AuditEvent` — action, safe detail, capability, outcome, timestamp.

Statuses, grouping fields, action names, and audit outcomes are literal unions. Actions cannot be arbitrary strings.

```mermaid
classDiagram
    class Payment {
        +string id
        +string customer
        +string createdAt
        +PaymentStatus status
        +PaymentMethod method
        +number amount
        +string reason
    }

    class InvestigationIntent {
        +DateRange date
        +StatusFilter status
        +GroupField groupBy
        +string search
        +boolean prepareReport
        +string assumptions
    }

    class WorkflowPlan {
        +WorkflowAction actions
    }

    class WorkflowAction {
        +string type
        +ActionValue value
    }

    class WorkspaceState {
        +WorkspaceFilters filters
        +string[] stages
    }

    class VerificationCheck {
        +string label
        +boolean passed
        +string detail
    }

    class ReportPayload {
        +string generatedAt
        +boolean synthetic
        +Summary summary
        +GroupCount[] groups
        +ReportRow[] rows
    }

    class AuditEvent {
        +string id
        +string label
        +AuditOutcome outcome
        +string capability
        +string createdAt
    }

    WorkflowPlan --> InvestigationIntent
    WorkflowPlan --> WorkflowAction
    WorkspaceState --> Payment
    ReportPayload --> Payment
    ReportPayload --> VerificationCheck
```

## Intent parsing

The parser is a small deterministic grammar, not a language model:

- status keywords: success/successful, failed/failure/declined, pending;
- date forms: today, yesterday, last N days, explicit ISO ranges, all dates;
- grouping: reason or status;
- search: payment ID (`PAY-###`), customer name, or free text after "find/search";
- report: report, summary, export, CSV, JSON, download;
- mutation denial: refund, capture, delete, remove, retry, cancel payment, change status, update amount;
- clarification for empty, vague, report-without-plan, or unsupported requests.

Assumptions are surfaced in the plan instead of hidden. The parser never silently invents an actionable mutation.

## Validation

`validatePlan()` runs at execution time even though the plan is already typed:

- verifies plan/action shape and allowed keys;
- checks allow-listed action names;
- checks date/status/group/search values and ranges;
- confirms the capability is read-only;
- rejects duplicate actions;
- requires a final report action when one is requested.

A parse-time denial is also audited so a blocked request leaves a trace.

## Execution and state

`executePlan()` receives the validated plan and a fresh synthetic snapshot. It resolves the date range against the snapshot's stable today, filters the immutable records, groups them, and verifies the result. It returns the new workspace state; React applies that state to the filters and table.

The manual controls call the same filter/group functions. This keeps the intent and manual paths comparable and prevents the "demo path" from diverging from ordinary UI behavior.

```mermaid
sequenceDiagram
    actor Analyst
    participant UI as React workspace
    participant API as Express API
    participant Domain as parse / plan / validate / execute
    participant Data as SQLite
    participant Store as audit_events

    Analyst->>UI: Submit request
    UI->>API: POST /api/intent/parse
    API->>Domain: Parse, build, validate
    Domain-->>API: Intent or clarification/denial
    API-->>UI: Plan or safe refusal
    Analyst->>UI: Review and run
    UI->>API: POST /api/workflows/execute
    API->>Domain: Execute validated plan
    Domain->>Data: Read fresh payment snapshot
    Domain->>Domain: Filter, group, verify
    API->>Store: Persist audit events
    API-->>UI: Workspace state + checks
    UI->>API: POST /api/reports/preview
    API-->>UI: JSON/CSV-ready report
    Analyst->>UI: Export explicitly
```

If the API cannot be reached, the client repeats the same domain calls against the
bundled ledger and marks the header **Local fallback**.

Verification is independent of display:

1. every visible row satisfies the requested status and date range;
2. every record that should match appears;
3. the rendered count equals the unique selected IDs;
4. group totals equal the selected row count;
5. a read-only snapshot confirms payment IDs, statuses, amounts, and failure reasons are unchanged.

The run fails closed: if any check fails, the outcome is failed and the UI does not present the result as verified. The workspace also recomputes four view checks after manual filtering.

## Reports and export

The report is built only from the current verified result. It includes constraints, assumptions, verification, aggregate breakdowns, and rows. JSON and CSV are serializations of the same object. CSV escapes cells. Export requires an explicit click after the report exists; it is not triggered by running the plan.

## Persistence and routing

- Public routes are clean paths: `/`, `/access`, `/workspace`, and `/activity`.
- Filters and section are encoded in the workspace URL, e.g. `/activity?d=last-7&s=Failed&g=reason`.
- The route parser validates dates, statuses, groups, sort order, and section. Legacy hash links are migrated to paths on first load.
- Static hosts must rewrite unknown paths to `index.html`; `public/_redirects` and `vercel.json` provide that fallback.
- The API stores 34 synthetic payments and audit events in SQLite. The browser caches validated audit events for reload speed, capped at 60, and writes on change.
- `X-Session-Id` scopes audit history to a browser session. Invalid or missing IDs fall back to `anonymous`.
- Theme is persisted separately and applied as `document.documentElement.dataset.theme`.
- Invalid or stale storage is ignored rather than crashing the app.

## Safety boundaries

- Read/report capability only.
- Financial mutations denied in the parser, runtime validation, and API.
- No endpoint updates a payment row; every run snapshots payment IDs, statuses, amounts, and reasons before and after.
- No arbitrary URLs, SQL, shell, or generated code. Audit events are the only writes.
- Request text is sent only to the configured API origin (`VITE_API_BASE_URL`), never to a model or payment provider.
- No secrets or real payment data in the bundle or database.
- Demo access is explicitly not authentication. The local API is not production authorization.
- A production system still needs authentication, tenant isolation, provider controls, retention, and monitoring.

## Accessibility and UX

- Semantic landmarks, labelled controls, visible focus, and keyboard shortcuts.
- Status messages use appropriate live-region behavior.
- Skip link, reduced-motion support, and responsive layouts.
- Light/dark themes share the same token contract.
- Mobile keeps the ledger horizontally scrollable inside its panel rather than overflowing the page.
- Responsive breakpoints run from 1180px down to 560px, with dedicated tablet, phone, and narrow-phone layouts.
- The identity mark is static; no logo animation is used.
- GSAP drives the workspace entrance, plan/report transitions, and metric-card pointer tilt; Three.js draws the hero ledger plaque; Lenis smooths workspace scrolling.
- `prefers-reduced-motion` disables GSAP timelines, pointer tilt, Lenis, count-up animation, and Three.js motion. The Three.js plaque is hidden when WebGL is unavailable.

## Deployment boundary

The frontend builds to static files. Any static host can serve it with an SPA rewrite.
The API runs on Node 22.5+ with a writable SQLite file or through the included
Dockerfile. Set `VITE_API_BASE_URL` before building to connect the two; without it,
the public build uses the bundled fallback. Real payment-provider integration,
production authorization, and retention remain explicitly out of scope.
