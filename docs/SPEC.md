# Specification — IntentDesk

## Product

IntentDesk is a local-first, read-only payment investigation workspace. It is built as a complete, self-contained product flow.

## Problem

Payment-support work is often buried under navigation: choose a date, pick a status, group by a reason, inspect the rows, then prepare a report. The analyst knows the goal but must translate it into several UI operations. A chat interface alone does not solve this because it can produce text without changing or proving the application state.

## Product statement

IntentDesk is a read-only payment investigation workspace that converts a supported request into a visible plan, checks every action against an explicit allow-list, executes the plan against the real workspace state, verifies the result independently, and records the run.

## Target user

An operations or customer-support analyst investigating failed payment attempts using synthetic data. The analyst needs speed, visibility, and a defensible record of what the system did.

## Goals

1. Demonstrate one polished end-to-end intent workflow.
2. Keep every planned action inspectable before it runs.
3. Make permission denial a first-class, visible outcome.
4. Prove the result instead of merely displaying it.
5. Keep the demo deterministic, local by default, and independent of a model or third-party runtime API.
6. Present the work as a designed product, not a chat wrapper.

## Non-goals

- Real payment processing, refunds, captures, retries, or provider integration.
- General natural-language understanding.
- Real authentication, multi-tenancy, or customer records.
- Production authentication, tenant authorization, or multi-tenancy.
- Autonomous or irreversible financial actions.
- Claims of production security, compliance, or model accuracy.

## Supported requests

| Request pattern | Result |
|---|---|
| "Show today's failed payments, group them by reason, and prepare a report." | Full read/report workflow for today's failed attempts |
| "Show yesterday's successful payments." | Date + status update, no report |
| "Show failed payments from last 7 days." | Relative range + status filter |
| "Show successful payments from 2026-03-01 to 2026-03-15." | Explicit date range |
| "Show pending payments from all dates." | All dates + pending status |
| "Find PAY-8041." | Search by synthetic payment ID |
| "Find the payment for Aisha." | Search by customer name |
| "Group all payments by reason." | All dates, all statuses, grouped by reason |
| "What are the failed payments?" | Status filter + default date assumption |
| "Refund PAY-8041." | Denied; read-only workspace |
| "Delete this payment." | Denied; read-only workspace |
| "Export the report." | Clarification; no report exists yet |
| "Show something interesting." | Clarification; no state change |

The parser supports a deliberately small grammar. It asks for clarification when it cannot map the request to an allow-listed intent.

## Workflow states

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Clarification: ambiguous or empty
    Idle --> Denied: mutation request
    Idle --> PlanReady: supported intent
    PlanReady --> Cancelled: cancel
    PlanReady --> Running: run
    Running --> Failed: validation or verification failure
    Running --> Verified: all checks pass
    Verified --> ReportReady: report requested
    Verified --> Complete: no report
    ReportReady --> Exported: explicit export
    Exported --> [*]
    Complete --> [*]
    Clarification --> [*]
    Denied --> [*]
    Cancelled --> [*]
    Failed --> [*]
```

The UI always shows which state the request is in. A denied or failed request never appears successful.

## Allowed action catalog

- `set-date` — one of `day`, `last`, `range`, `all`.
- `set-status` — `All`, `Succeeded`, `Failed`, `Pending`.
- `group-by` — `reason` or `status`.
- `set-search` — free text matched against ID, customer, method, or reason.
- `prepare-report` — preview from the verified result.

Export is a separate UI action that requires an explicit click after the report exists; it is not a workflow action. The runtime validator rejects unknown action names, extra keys, missing parameters, unsupported dates, unsupported grouping fields, and empty searches.

## Verification model

After execution, the executor recomputes the expected rows from the synthetic dataset and returns checks:

1. **No false positives** — every shown row matches the requested status and date range.
2. **No omitted matches** — every matching row appears in the visible result.
3. **Complete selection** — the row count equals unique matching IDs.
4. **Groups reconcile** — grouped totals equal the filtered row count.
5. **Read-only integrity** — payment IDs, statuses, amounts, and failure reasons are unchanged by the run.

The workspace also shows four live view checks after manual filtering. A run passes only when all checks pass.

## Report contract

The report contains:

- title and synthetic-data notice;
- generated timestamp;
- applied constraints and assumptions;
- row count and amount total;
- verification check list;
- the selected group breakdown (failure reason or status);
- rows with ID, customer, created time, status, method, amount, and failure reason.

JSON and CSV are generated from the same verified report object. CSV cells are escaped. Export is only enabled while verified results remain visible.

## UX requirements

- Landing page explains the product, shows a real interface preview, and states the limits.
- Demo access page never asks for credentials.
- Workspace uses a calm operations-desk language: paper, ink, rules, stamps, mono figures.
- Plan actions are numbered and readable before execution.
- Denial copy explains the boundary without pretending to be an error.
- Empty, success, denied, cancelled, and failed states are visually distinct.
- Desktop and mobile layouts avoid horizontal page overflow.
- Keyboard: submit, review, run, cancel, search, close overlays, switch sections, toggle theme.
- Light/dark themes and reduced-motion support.
- Focus is visible; status messages use live regions where appropriate.

## Success criteria

- A judge can complete the scripted request without explanation.
- The workspace visibly changes, rather than only returning text.
- A refund request is denied and audited.
- Verification fails closed if data or constraints do not reconcile.
- Frontend and API typecheck and tests pass.
- The workspace runs against the local read-only API and remains usable through the bundled fallback.
- The team can honestly explain what is implemented and what is not.

## Out of scope for this prototype

- Production infrastructure, secrets, retention, and monitoring.
- A recorded demo video at the time of writing.
- A production authentication and tenant-authorization model.
- Model-generated plans.
- Real payment-provider data.
