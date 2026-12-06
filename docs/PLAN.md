# Build Plan — IntentDesk

Status: implementation complete through polish and verification; release packaging remains.

```mermaid
timeline
    title Delivery sequence
    Discovery and scope : Track selection : Read-only boundary : Demo story
    Foundation : Vite + React + TypeScript : Strict checks : Module layout
    Domain : Synthetic payments : Date and filter rules : Types
    Intent : Parser : Plan builder : Runtime validation
    Workspace : Plan review : Execution : Verification
    Reporting : Audit trail : Persistence : JSON and CSV
    Design : Ledger-room visual system : Responsive UI : Themes
    Release : Documentation : Browser checks : Build and walkthrough
```

## Phase 0 — Discovery and scope

**Status: done**

- Confirm product scope and acceptance criteria.
- Reject real payment integration, authentication, and arbitrary agent actions.
- Lock a deterministic, local, read/report-only demo.
- Record the product boundary in the brief and requirements.

**Exit:** one clear demo story and explicit non-goals.

## Phase 1 — Foundation

**Status: done**

- Scaffold Vite + React + TypeScript.
- Enable strict TypeScript.
- Add `dev`, `typecheck`, `test`, `build`, `lint`, and `preview` scripts.
- Create app, feature, data, type, and test boundaries.

**Exit:** the app runs locally; typecheck passes.

## Phase 2 — Synthetic payment domain

**Status: done**

- Define payment, intent, workflow action, validation, verification, report, and audit types.
- Add 34 synthetic records with varied dates, statuses, methods, amounts, reasons, and customers.
- Implement date-range resolution and deterministic "today" snapshotting.
- Implement filtering, grouping, totals, and verification.
- Keep manual filters and intent execution on the same functions.

**Exit:** filters, groups, and verification agree on fixture data.

## Phase 3 — Intent to plan

**Status: done**

- Implement deterministic parsing for status, date range, grouping, search, report intent, and payment IDs.
- Return assumptions where a safe default is used.
- Detect refund, capture, delete, and mutation language and return a read-only denial.
- Return clarification for empty, ambiguous, or unsupported requests.
- Build a typed plan with human-readable descriptions.
- Validate plan shape and action parameters at runtime.

**Exit:** every supported pattern creates the expected plan; denied and ambiguous requests cannot create executable actions.

## Phase 4 — Workspace execution

**Status: done**

- Build landing, demo access, and workspace views.
- Add filter controls, ledger table, group summary, and request composer.
- Add plan review, cancel, run, and keyboard shortcuts.
- Apply validated plans to actual workspace state.
- Show verification results and execution outcome.

**Exit:** the scripted request changes the workspace and produces a verified result.

## Phase 5 — Report, audit, persistence

**Status: done**

- Build the report preview from verified visible rows.
- Add JSON and CSV export with explicit confirmation.
- Add timestamped audit events for success, denial, cancellation, and failure.
- Persist the audit trail in SQLite through the local API, with a validated browser cache and a cap.
- Add URL-encoded filter/section routing and theme persistence.

**Exit:** reload keeps the workspace section and audit trail; export is confirmation-gated.

## Phase 6 — Product design pass

**Status: done**

- Replace the initial template look with a ledger-room operations desk.
- Add EB Garamond display, Instrument Sans UI, and IBM Plex Mono figures.
- Build the landing hero with a code-built declined-payment ledger and verified stamp.
- Refine spacing, type scale, buttons, tables, stamps, and responsive behavior.
- Fix dark-theme activation, skip-link placement, mobile CTA labels, and button wrapping.

**Exit:** desktop and mobile screenshots show a coherent product with no horizontal overflow.

## Phase 7 — Local API

**Status: done**

- Build the Express 5 + `node:sqlite` read-only API with typed routes.
- Serve 34 synthetic payments and session audit events.
- Enforce the read/report allow-list server-side and snapshot payments before/after execution.
- Add the typed frontend client with health status and automatic bundled fallback.
- Add API tests and Docker packaging.

**Exit:** browser E2E passes with **API connected** and **Local fallback**.

## Phase 8 — Verification and release

**Status: in progress**

- [x] Frontend typecheck passes.
- [x] Fourteen domain/workflow/routing tests pass.
- [x] API typecheck passes and nine integration tests pass.
- [x] Browser flows checked with Playwright: landing, access, plan, run, report, export, denial, dark mode, API online and offline.
- [x] No console errors or horizontal page overflow at 1440px and 390px.
- [x] Re-check plan/report screenshots after the latest CSS fixes.
- [x] Confirm mobile header shows only one CTA.
- [x] Update README and core docs.
- [x] Add specification, plan, stack, and project docs.
- [x] Run final typecheck and tests.
- [x] Run production build.
- [ ] Deploy and verify from a signed-out browser.
- [ ] Record the 3–4 minute demo.
- [ ] Back up source, docs, and video.
- [ ] Submit before the deadline.

**Note:** `npm run lint` is currently blocked by a local Application Control policy on the oxlint native binding. Treat this as an environment issue, not a code result.

## Risks and controls

| Risk | Control |
|---|---|
| App looks like a chatbot | Show plan, real workspace mutation, verification, and audit |
| Parser overreaches | Small grammar, assumptions surfaced, clarification on uncertainty |
| Unsafe action | Read-only capability, typed allow-list, parse-time denial, runtime validation |
| Verification is cosmetic | Independent recomputation and fail-closed result |
| Demo depends on network | Local API is primary, but the bundled fallback completes the same workflow offline |
| Release rushed | Docs, tests, and demo path completed before deployment/video |

## Deliberate non-work

- No LLM integration.
- No real auth, tenant authorization, or production hardening.
- No payment provider.
- No multi-tenant data.
- No write endpoint for payment records.
- No arbitrary workflow execution.
- No claims about real-world security or compliance.
