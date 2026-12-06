# Implementation Guide

## Chosen stack

- React 19 + TypeScript 7 for the interactive workspace and typed domain model.
- Vite 8 for local development and a static production bundle.
- Plain CSS with custom properties for a dependency-light design system.
- Vitest for deterministic domain/workflow tests.
- Express 5 + TypeScript + `node:sqlite` for a local read-only API and session audit store.
- Synthetic fixtures; no model API, authentication service, or payment provider.

The stack is deliberately small. The product behavior lives in pure TypeScript functions, which makes it testable without a browser and keeps the UI an orchestration layer rather than a second implementation of the rules.

## Domain flow

```mermaid
flowchart TD
    A[Request] --> B[Express API / parseIntent]
    B -->|intent| C[buildPlan]
    B -->|clarification or denial| D[No plan]
    C --> E[validatePlan]
    E -->|allowed| F[Review]
    E -->|invalid| G[Show validation failure]
    F -->|cancel| H[API audit event]
    F -->|run| I[executePlan]
    I --> J[filterPayments + verification]
    J -->|passed| K[buildReport]
    J -->|failed| L[Show failed result]
    K --> M[Export JSON or CSV]
    I --> N[(SQLite audit)]
    B -. API offline .-> O[Bundled fallback]
    O --> C
```

### 1. Parse

`POST /api/intent/parse` uses `parseIntent.ts` and the same grammar as the browser
fallback. The parser recognizes:

- status words;
- today / yesterday / last N days / explicit ISO range / all dates;
- group by reason or status;
- search by payment ID, customer, or free text;
- report/export/summary intent;
- mutation language that must be denied.

It returns `{ kind: 'intent' }`, `{ kind: 'clarification' }`, or `{ kind: 'denied' }`. Assumptions are included in the intent so the plan can explain them.

### 2. Plan

`buildPlan.ts` converts the intent into ordered `WorkflowAction` objects. Each action has a literal `kind` and typed payload. The plan also carries a human-readable summary and a read-only capability label.

### 3. Validate

`validatePlan.ts` is the runtime gate. It checks:

- plan and action shape;
- exact allowed keys;
- action names against the allow-list;
- valid date/status/group/search parameters;
- read-only capability;
- duplicate actions;
- required report action.

Do not rely on TypeScript unions for data that could later arrive from an external source. The validator is the boundary.

### 4. Execute

`executePlan.ts` takes a fresh dataset snapshot and the validated plan. It resolves the
date range, filters records, computes groups, verifies the selection, and returns a new
workspace state plus stages. It does not mutate the source records. The API reads the
snapshot from SQLite; the offline fallback reads the bundled ledger.

### 5. Report

`buildReport.ts` creates a report only from the verified, visible rows. `serializeReportJson` and `serializeReportCsv` share the report object. CSV escaping is covered by tests.

## State ownership

- `App.tsx` owns the public page route and theme.
- `Workspace.tsx` owns filters, sort, selected section, active plan, execution result, report readiness, backend status, and audit state.
- `lib/api.ts` owns API base URL, session ID header, typed requests, health status, and fallback decisions.
- The Express API owns payments, server-side validation, SQLite, and session audit persistence.
- `PaymentsPanel.tsx` renders filters, groups, the ledger, and live verification.
- `IntentPanel.tsx` renders the request form, plan review, execution summary, report preview, copy, and export controls.
- `AuditTrail.tsx` renders ordered events and clear-history confirmation.
- `WorkspaceHeader.tsx` owns the full-width brand, section navigation, theme, and exit controls.
- `TiltCard.tsx`, `LedgerStack3D.tsx`, and `workflowStage.ts` are presentation helpers; they do not own domain state.
- `storage.ts`, `routing.ts`, and `theme.ts` isolate browser persistence.

## Styling

- `src/app/app.css` is the single design-system stylesheet.
- Tokens cover paper, surface, ink, muted ink, rule, accent, success, warning, danger, radii, shadows, and type.
- The dark theme overrides tokens under `:root[data-theme='dark']`.
- Fonts are imported in `src/main.tsx` from Fontsource packages.
- The landing hero ledger is built from DOM, not an image.
- The workspace hero uses a lazily imported Three.js ledger plaque with a static fallback if WebGL is unavailable.
- GSAP drives the workspace entrance, plan/report transitions, and metric-card pointer tilt.
- The identity mark is a static SVG; the logo itself has no animation.
- Lenis smooths workspace scrolling and section navigation; it is disabled for reduced motion.
- Responsive breakpoints run from 1180px down to 560px, with dedicated tablet, phone, and narrow-phone layouts.
- The mobile ledger scrolls inside its panel; the page itself must not overflow.
- `prefers-reduced-motion` disables GSAP timelines, pointer tilt, Lenis, count-up animation, and Three.js motion.

## Extending the product

### Add a read/report action

1. Add a literal member to the `WorkflowAction` union in `src/types/domain.ts`.
2. Add parsing/building logic in `buildPlan.ts`.
3. Add validation and allowed keys in `validatePlan.ts`.
4. Apply it in `executePlan.ts`.
5. Describe it in `describePlan.ts`.
6. Add a UI control if it should also be available manually.
7. Add tests for the allowed and malformed shapes.

### Change the parser vocabulary

Keep synonyms close to the parser. Update the assumption copy and table in `SPEC.md`. Add a positive and negative test for each new synonym that could change a filter.

### Add a report format

Build from the existing `InvestigationReport` object. Add a serializer and a test for quoting/escaping. Keep export confirmation separate from report generation.

### Replace the dataset

Preserve the `Payment` contract and the stable `today`/`createdAt` shape. Update
`src/data/payments.ts` for fallback and the companion repository's `src/db/` for SQLite, then run
`npm run db:reset` so relative dates stay meaningful. Update verification tests so counts
and dates remain explicit. Never add real customer or payment data.

## Verification checklist

- [x] Scripted request builds the expected typed plan.
- [x] Execution changes the actual filters, grouping, and visible rows.
- [x] No successful record appears in a failed-only result.
- [x] Report preview matches the verified result.
- [x] Export requires an explicit click after the report exists.
- [x] Unsupported/ambiguous text asks for clarification without mutating state.
- [x] Denied actions are visible, audited, and do not mutate payment data.
- [x] Audit distinguishes success, denial, cancellation, and failure.
- [x] Keyboard use can submit, review, run, cancel, and navigate.
- [x] The API is the primary path; the bundled ledger is an automatic offline fallback.
- [x] No model key or third-party runtime API is needed.
- [x] Frontend tests cover parsing, validation, execution, verification, reports, and routing.
- [x] API tests cover health, filters, parsing, execution, reports, audit, and read-only enforcement.
- [x] Public deployment and signed-out link verification.
- [x] Browser E2E verified with API online and stopped.
- [ ] Demo video recorded and backed up.
- [x] Final production build.

## Finish-line plan

| Priority | Task |
|---|---|
| 1 | Re-check latest visual fixes at desktop and 390px |
| 2 | Run frontend and API typecheck, tests, and builds |
| 3 | Deploy the frontend; deploy the API or keep the fallback statement |
| 4 | Record the 3–4 minute demo using `DEMO_SCRIPT.md` |
| 5 | Back up source, docs, and video; submit early |

Do not add a model integration or real payment provider at this stage. The product is stronger with a narrow, verified, honest workflow than with an unverified feature expansion.

## Command notes

```bash
# Frontend
npm install
npm run dev
npm run typecheck
npm test
npm run lint
npm run build
npm run preview

# API
cd ../spectov-backend
npm install
npm run db:reset
npm run dev
npm run typecheck
npm test
npm run build
```

If `npm run lint` fails because the native oxlint binding is blocked by a local application-control policy, that is an environment issue. Do not treat it as a source failure; run the project build and tests instead.
