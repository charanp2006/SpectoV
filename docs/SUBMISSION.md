# Submission Notes — IntentDesk

## Entry

- **Event:** SNH'26
- **Track:** Web Development
- **Problem statement:** WD-05 — WebIntentOS: Intent-Based Web Navigation
- **Format:** Individual
- **Project:** SpectoV / IntentDesk
- **Official track:** https://snh.hiringspectov.com/tracks/web-dev/
- **Official rules:** https://snh.hiringspectov.com/rules/
- **Deadline:** 6 December 2026 (submissions close)

## Problem

Support analysts pay a navigation tax for routine payment questions. Finding today's failed attempts and preparing a reason summary requires opening the correct area, selecting a date, applying a status filter, choosing a grouping, checking rows, and preparing an export. A chat response alone would still leave the analyst to perform the actual work.

## Solution

IntentDesk converts a supported request into a typed, reviewable workflow. It validates every action against a read/report allow-list, applies the plan to the real workspace, verifies the result independently, and records the run. The analyst sees the plan before it runs and can cancel it. A refund or deletion request is denied rather than silently ignored.

The core demo is deterministic and local. There is no model call, backend, API key, or payment-provider dependency.

## WD-05 traceability

| Requirement | Implementation | Evidence |
|---|---|---|
| Interpret user intent | Deterministic parser for status, date, grouping, search, payment ID, report, and refund language | `src/features/intent/parseIntent.ts`; parser tests |
| Generate a workflow | Typed ordered plan with a reviewable action list | `buildPlan.ts`, `describePlan.ts`; plan panel |
| Validate permissions | Runtime allow-list, action shape checks, read-only capability, parse-time denial | `validatePlan.ts`; refund demo |
| Execute against application state | Plan updates actual filters, grouping, and report state | `executePlan.ts`; visible workspace changes |
| Verify application state | Independent recomputation: false positives, omissions, count completeness, group reconciliation, read-only integrity | `filterPayments.ts`; verification strip |
| Handle failure safely | Clarification, denial, cancellation, validation failure, verification failure | Intent panel states; audit outcomes |
| Provide an audit trail | Timestamped events with action, detail, capability, outcome; persisted and capped | `storage.ts`, `AuditTrail.tsx`; Activity section |
| Make it usable | Landing, demo access, responsive workspace, themes, keyboard support, focus states | `src/app/`; browser checks |

## Feature summary

- Public landing page with a code-built payment ledger and operating limits.
- Demo access without credentials or an authentication claim.
- 34 synthetic payment records.
- Supported requests for today, yesterday, relative ranges, explicit ranges, all dates, statuses, grouping, customer search, and payment-ID search.
- Read-only denial for refunds, captures, status changes, deletes, and similar mutations.
- Review, run, cancel, and keyboard shortcuts.
- Five run checks and four live view checks.
- Verified JSON/CSV report preview and explicit export.
- Persisted audit trail with success, denied, cancelled, and failed outcomes.
- Light/dark themes; mobile layout; reduced-motion support.
- Typecheck and 12 tests passing.

## Judging map

### Technical implementation — 25%

Strict TypeScript, typed unions, runtime plan validation, pure domain functions, independent verification, stable synthetic data, URL state, and tested workflow stages.

### Innovation — 20%

The product is not a chat overlay. It turns intent into an inspectable workflow, proves the result, and treats refusal as part of the interaction model. Verification and the read-only boundary are designed features, not disclaimers.

### Problem solving — 20%

The demo starts with a concrete analyst task and measures the manual path against the intent path on the same records. The workflow changes the workspace rather than producing a detached answer.

### UX — 15%

A deliberate ledger-room visual language, clear plan review, visible states, responsive layout, themes, keyboard support, and honest copy about synthetic data and limits.

### Scalability — 10%

Domain logic is separated from rendering. New read/report actions can be added to the typed union, validator, executor, and catalog without rewriting the parser or UI. The report schema is independent of the export format.

### Presentation — 10%

A 3–4 minute demo script, a README with setup and architecture, and a submission document that maps every WD-05 requirement to code and visible behavior.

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
- Deployment and demo video are still pending at the time of writing.

## Final submission checklist

- [x] Working local app.
- [x] README, spec, architecture, requirements, stack, plan, demo, and submission docs.
- [x] Typecheck passes.
- [x] Domain/workflow tests pass.
- [x] Final visual check after latest CSS fixes.
- [x] Production build.
- [ ] Deploy to a public static host.
- [ ] Verify the public link signed out.
- [ ] Record the 3–4 minute demo with synthetic data.
- [ ] Confirm repository access for evaluators.
- [ ] Back up source, docs, and video.
- [ ] Submit before the deadline.

## Honest positioning

IntentDesk demonstrates a trustworthy intent workflow on fictional data. It does not claim real payment integration, production authorization, regulatory compliance, or universal language understanding. The value on display is the combination of a reviewable plan, a real workspace change, independent verification, and a durable audit trail.
