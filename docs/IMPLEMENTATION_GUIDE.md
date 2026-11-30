# Implementation Guide

## Chosen stack

- React + TypeScript for the interactive UI and typed domain model.
- Vite for local development and production bundling.
- CSS Modules or plain scoped app styles for a fast, dependency-light interface.
- Local synthetic fixture data; no required server or AI API.

This stack keeps the build runnable on a laptop and leaves time for the important WD-05 behavior: action planning, validation, execution, verification, and the demo.

## Build sequence

### Phase 1 — Scaffold and baseline

1. Create a React + TypeScript Vite project.
2. Enable strict TypeScript and add `typecheck`, `dev`, and `build` scripts.
3. Create the documented source folders and a minimal app shell.
4. Make the app run locally before adding features.

**Done when:** `npm run typecheck` and `npm run build` both pass.

### Phase 2 — Synthetic payments and manual controls

1. Define typed payment/status/failure-reason models.
2. Add 15–25 fictional payment records covering successful/failed statuses, varied dates, amounts, and failure reasons.
3. Build a payment table with date/status filters and grouping.
4. Add a visible synthetic-data notice.

**Done when:** Manual filters and grouping produce correct results for the fixtures.

### Phase 3 — Intent to plan

1. Define a typed intent and discriminated `WorkflowAction` union.
2. Parse two or three supported utterances with deterministic rules.
3. Build a readable plan from parsed intent.
4. Reject unsupported and ambiguous requests; do not guess.

**Done when:** Supported utterances create expected plans; unsupported input cannot generate executable actions.

The plan validator must also check unknown runtime input before actions execute. TypeScript's compile-time union is not a substitute for validating data that may later come from an external model or API.

### Phase 4 — Validation and execution

1. Validate every plan step against the allow-list and current capabilities.
2. Add a plan review/cancel stage.
3. Execute allowed actions by calling the same functions used by manual controls.
4. Verify result postconditions.
5. Append success, denial, cancellation, and failure audit events.

**Done when:** The scripted request filters the UI correctly and audit entries explain what happened.

### Phase 5 — Report and confirmation

1. Generate a report preview from the verified visible data.
2. Require explicit confirmation before creating a downloadable file.
3. Test that cancelling export has no effect.

**Done when:** Preview and export reflect only current filtered data and a user confirmation is required.

### Phase 6 — Polish and submission

1. Add responsive styles, keyboard navigation, focus states, and clear status messages.
2. Add empty, denied, and failure states.
3. Test the main flow and edge cases manually and with focused unit tests.
4. Run typecheck/build from a clean install.
5. Deploy, verify public access, record the demo, and prepare submission materials.

## Recommended component breakdown

- `App`: page layout and shared state.
- `IntentComposer`: request input and parse feedback.
- `PlanReview`: ordered actions, validation status, run/cancel actions.
- `PaymentWorkspace`: filters, table, counts, and group view.
- `ReportPreview`: result summary and confirmation-gated export.
- `AuditTrail`: ordered workflow events.

Use React state for the small local prototype. Avoid adding a state-management framework unless the app's actual complexity demands it.

## Verification checklist

- [ ] Today's failed payment request builds the expected typed plan.
- [ ] Execution changes the actual filters/grouping and visible rows.
- [ ] No successful record appears in the failed-only result.
- [ ] Report preview matches filtered results.
- [ ] Export does not occur before confirmation.
- [ ] Ambiguous/unsupported text requests clarification and does not mutate app state.
- [ ] Denied actions are visible and do not mutate payment data.
- [ ] Audit events distinguish success, denial, cancellation, and failure.
- [ ] Keyboard-only use can submit a request, review, execute, and cancel.
- [ ] No network/API key is needed for the core demo.
- [ ] Public demo and repository links work when signed out.

## Six-day work plan

| Day | Main outcome |
|---|---|
| 1 | Scaffold, app shell, deployed baseline, scope locked |
| 2 | Synthetic payment workspace and manual filters |
| 3 | Typed parser and plan review |
| 4 | Validator, executor, result verification, audit trail |
| 5 | Report preview, UX polish, focused tests, demo recording |
| 6 | Freeze features, clean build, submit early, verify links/backups |

Keep deployment, documentation, and the demo recording ahead of the final deadline. Do not spend the first half of the build adding optional AI integrations.
