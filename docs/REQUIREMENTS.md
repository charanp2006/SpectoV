# Requirements and Acceptance Criteria

Status: implemented in the local prototype unless explicitly marked otherwise.

## Functional requirements

### FR-01 — Public product entry

A visitor can understand the product, its intended user, and its operating limits from the landing page.

**Acceptance:** the landing page states what the app does, shows an interface preview, names the synthetic-data boundary, and links into the demo flow.

### FR-02 — Demo access

The user can enter the sample workspace without creating an account or entering credentials.

**Acceptance:** the access screen explicitly says it is a demo, requests no personal or payment data, and opens the workspace.

### FR-03 — Intent input

The user can enter a goal in plain language and submit it.

**Acceptance:** empty input is rejected with a clear message. Supported requests produce a structured intent. Unsupported or ambiguous input produces a clarification and no application-state change.

### FR-04 — Typed plan

Supported intent becomes a readable ordered list of typed actions.

**Acceptance:** the plan shows date range, status filter, grouping field, optional search, assumptions, report request, and a before/after workspace delta for filters that will change. No action outside the allow-list can be represented as executable.

### FR-05 — Review and cancel

The user can review the plan before it runs and cancel it.

**Acceptance:** cancelling does not apply filters or groups, does not create a report, and is recorded as cancelled in the audit trail.

### FR-06 — Permission validation

The system checks each action against the allow-list and current read-only capability.

**Acceptance:** refunds, captures, deletes, retries, and related mutations are visibly denied, audited, and do not change payment records. Unknown or malformed actions are rejected at runtime.

### FR-07 — Execution against application state

Allowed workflow actions update the actual workspace controls and data view.

**Acceptance:** after execution, the date/status/group/search controls reflect the plan and the visible rows come from the same filtered synthetic records used by manual controls.

### FR-08 — Independent verification

The system checks that the result satisfies the requested constraints and that the data was not mutated.

**Acceptance:** the verification strip shows five run checks: no false positives, no omitted matches, complete unique selection, reconciled groups, and read-only integrity. A failed check produces a failed outcome, not success.

### FR-09 — Report preview and export

The app prepares a report preview from verified results.

**Acceptance:** the preview is generated from currently visible verified results. JSON and CSV export require a separate explicit action. CSV cells are escaped. Export is unavailable when the result is not verified or no report exists.

### FR-10 — Audit history

The app records workflow actions and outcomes.

**Acceptance:** each event shows action, safe detail, capability, outcome, and time. Success, denial, cancellation, and failure are distinguishable. History is persisted locally with validation and capped at 60 events.

### FR-11 — Manual workflow

The user can reach the same filtered/grouped result using visible controls.

**Acceptance:** manual and intent-driven paths call the same date/filter/group functions, so counts and rows agree for the same criteria.

### FR-12 — Search and supported request variants

The user can find records by synthetic payment ID or customer, and can request status, date, grouping, and report variants.

**Acceptance:** supported patterns produce the expected intent and plan; unsupported values produce clarification or denial without guessing.

### FR-13 — Theme, routing, and navigation preferences

The user can switch light/dark theme, navigate sections, and return to a URL-encoded workspace state.

**Acceptance:** theme persists and respects reduced motion. Filters, sort, and section round-trip through the workspace URL. Invalid routes or filter values fall back safely.

### FR-14 — Responsive and keyboard-accessible UI

The workspace is usable on desktop and narrow screens without page overflow.

**Acceptance:** the ledger scrolls inside its panel on mobile; the header CTA is unambiguous; focus is visible; keyboard users can reach the request, plan, run, cancel, and navigation controls. Shortcuts are documented in the UI.

### FR-15 — Local read-only API

The workspace uses a local Express + SQLite API for payments, parsing, workflow execution, reports, and session audit.

**Acceptance:** the API rejects mutation actions, never writes a payment record, validates request bodies, returns the same report shape as the fallback, and the browser shows **API connected**. If the API is unavailable or `/api/health` fails, the browser shows **Local fallback** and completes the workflow from bundled records.

## Non-functional requirements

- TypeScript strict mode in the frontend and API.
- Deterministic core demo with no model, API key, or third-party runtime dependency.
- The local API is the primary path; the bundled dataset is an automatic offline fallback.
- Synthetic data only; no secrets or real customer/payment data.
- Clear empty, success, denied, cancelled, failed, and verification-failure states.
- No arbitrary code execution or unrestricted generated actions.
- Readable type scale and contrast in both themes.
- Reduced-motion support.
- Browser persistence must not crash on malformed storage.
- The API must keep payment records read-only; only session audit events are written.
- Report output must be generated from verified data only.
- The app must remain explainable without claiming unsupported integrations.

## Test coverage

`tests/intent.test.ts` covers:

- scripted full workflow plan;
- default-date assumption;
- clarification for insufficient context;
- read-only refund denial;
- relative and explicit dates;
- payment-ID and customer search;
- grouping execution and counts;
- all-status search;
- independent verification and tamper detection;
- CSV escaping and JSON report shape;
- routing round-trip;
- workflow stage progression and aggregate reconciliation.

API tests cover health, payment filters, parse validation, read-only execution, reports, audit scoping, and mutation denial.

Verified locally:

```text
frontend npm run typecheck  → pass
frontend npm test           → 14/14 pass
frontend npm run build      → pass
api npm run typecheck       → pass
api npm test                → 9/9 pass
api npm run build           → pass
```

Browser checks covered landing, access, workspace, plan, execution, report, export, denial, dark mode, 390px mobile layout, API-online, and API-offline fallback. No console errors or horizontal page overflow were observed.

## Project deliverables

- [x] Working local frontend and API.
- [x] Public frontend source repository.
- [ ] Public companion API repository (URL pending publication).
- [x] README with setup, features, architecture, and limitations.
- [x] Problem/solution description.
- [x] Architecture and workflow documentation.
- [x] Technology stack and third-party disclosure.
- [x] Demo script.
- [x] Deployed public frontend URL.
- [x] Final signed-out link verification.
- [ ] Recorded demo video.
- [ ] Backups of project and release assets.

## Out of scope

- Real authentication or account creation.
- Real payment-provider integration.
- Production server-side authorization or tenant isolation.
- Multi-tenant data.
- Production compliance or monitoring claims.
- General-purpose conversational AI.
