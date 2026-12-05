# Project Notes — IntentDesk

## What it is

IntentDesk is a verified, read-only payment investigation workspace. It converts a supported request into a typed, reviewable workflow, validates every action against a read/report allow-list, applies the plan to the real workspace, verifies the result independently, and records the run.

The product is deliberately narrow. It can read and report. It cannot refund, capture, retry, delete, or change a payment.

## Problem

Support analysts pay a navigation tax for routine payment questions. Finding today's failed attempts and preparing a reason summary requires opening the correct area, selecting a date, applying a status filter, choosing a grouping, checking rows, and preparing an export. A chat response alone would still leave the analyst to perform the actual work.

## Solution

The analyst describes the goal. IntentDesk shows the plan before it runs, applies the plan through the application's ordinary state changes, checks the outcome independently, and keeps a durable record. A refund or deletion request is denied rather than silently ignored.

The core experience is deterministic and local. There is no model call, backend, API key, or payment-provider dependency.

## Capability map

| Capability | Implementation | Evidence |
|---|---|---|
| Interpret user intent | Deterministic parser for status, date, grouping, search, payment ID, report, and refund language | `src/features/intent/parseIntent.ts`; parser tests |
| Generate a workflow | Typed ordered plan with a reviewable action list | `buildPlan.ts`, `describePlan.ts`; plan panel |
| Preview the state change | Before/after workspace delta for date, status, grouping, and search | `describeWorkspaceDelta`; workspace change card |
| Validate permissions | Runtime allow-list, action shape checks, read-only capability, parse-time denial | `validatePlan.ts`; refund demo |
| Execute against application state | Plan updates actual filters, grouping, and report state | `executePlan.ts`; visible workspace changes |
| Verify application state | Independent recomputation: false positives, omissions, count completeness, group reconciliation, read-only integrity | `filterPayments.ts`; verification strip |
| Handle failure safely | Clarification, denial, cancellation, validation failure, verification failure | Intent panel states; audit outcomes |
| Provide an audit trail | Timestamped events with action, detail, capability, outcome; persisted and capped | `storage.ts`, `AuditTrail.tsx`; Activity section |
| Make it usable | Landing, demo access, responsive workspace, themes, keyboard support, focus states | `src/app/`; browser checks |
| Share the exact view | Clean path routes and URL-encoded date, status, grouping, search, and section state | `src/app/routing.ts`; routing tests |

## Feature summary

- Public landing page with a code-built payment ledger and operating limits.
- Demo access without credentials or an authentication claim.
- 34 synthetic payment records.
- Supported requests for today, yesterday, relative ranges, explicit ranges, all dates, statuses, grouping, customer search, and payment-ID search.
- Read-only denial for refunds, captures, status changes, deletes, and similar mutations.
- Review, run, cancel, workspace delta preview, and keyboard shortcuts.
- Five run checks and four live view checks.
- Verified JSON/CSV report preview and explicit export.
- Persisted audit trail with success, denied, cancelled, and failed outcomes.
- Light/dark themes; mobile layout; reduced-motion support.
- Static ID monogram identity mark with an accent verification check.
- Clean path routes: `/`, `/access`, `/workspace`, and `/activity`.
- Typecheck and 14 tests passing.

## Product principles

### Review before execution

The plan is visible, typed, and cancellable. The analyst can inspect the actions and their capability labels before anything changes.

### Least privilege

Every plan is checked against a runtime read/report allow-list. Mutation language is denied at parse time and again at validation time. Denial is an audited outcome, not a silent failure.

### Proof over presentation

The run is verified by recomputing the selection, checking for false positives and omissions, confirming duplicate-free counts, reconciling group totals, and asserting that records were not mutated.

### Honest failure

Clarification, denial, cancellation, validation failure, and verification failure each have a visible state and an audit outcome.

### Durable evidence

The audit trail stores workflow labels, safe details, capabilities, outcomes, and timestamps. It is persisted locally and capped at 60 events.

## Demo in one paragraph

Open the workspace, run “Show today's failed payments, group them by reason, and prepare a report,” inspect the plan, execute it, point to the verified results and reconciled groups, open the report preview, export CSV, then try “Refund PAY-8041” to show the denial and the audit trail. Finish on the operating limits: synthetic data, read-only capability, no payment provider.

## Third-party tools

See [TECH_STACK.md](TECH_STACK.md). The main dependencies are React, Vite, TypeScript, Vitest, Phosphor Icons, and locally bundled Fontsource fonts. No AI model or payment API is used.

## Limitations

- Deterministic supported grammar, not general natural-language understanding.
- Client-side permission checks are a product demonstration, not a production security boundary.
- Synthetic data only; no real provider, customer, or payment records.
- Audit history is local to one browser and can be cleared.
- No backend, multi-tenancy, compliance program, or production monitoring.
- Static deployment configuration is present; the final public redeploy and walkthrough recording are still pending at the time of writing.

## Release checklist

- [x] Working local app.
- [x] README, specification, architecture, requirements, stack, plan, demo, and project notes.
- [x] Static ID-monogram mark and favicon across app surfaces.
- [x] 10-slide submission deck and rendered PDF.
- [x] Typecheck passes.
- [x] Domain, workflow, and routing tests pass.
- [x] Final visual check after latest CSS fixes.
- [x] Production build.
- [ ] Deploy to a public static host with SPA fallback.
- [ ] Verify the public link signed out.
- [ ] Record the product walkthrough with synthetic data.
- [ ] Confirm repository access for reviewers.
- [ ] Back up source, docs, and walkthrough.
- [ ] Publish.

## Positioning

IntentDesk demonstrates a trustworthy intent workflow on fictional data. It does not claim real payment integration, production authorization, regulatory compliance, or universal language understanding. The value on display is the combination of a reviewable plan, a real workspace change, independent verification, and a durable audit trail.
