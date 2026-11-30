# Architecture — IntentDesk

## Overview

The first release is a browser-based TypeScript app. The core workflow is local and deterministic, so the main demo does not depend on an LLM, backend, payment provider, or internet connection.

```text
User goal
  ↓
Intent parser (supported grammar)
  ↓
Typed intent
  ↓
Plan builder
  ↓
Allow-list + permission validator
  ↓ (user reviews and confirms)
Workflow executor
  ├── update payment workspace state
  ├── filter/group synthetic records
  ├── verify postconditions
  └── append audit events
  ↓
Verified results + report preview
```

## Suggested module boundaries

```text
src/
├── app/
│   ├── App.tsx
│   └── app.css
├── data/
│   └── payments.ts
├── features/
│   ├── intent/
│   │   ├── parseIntent.ts
│   │   ├── buildPlan.ts
│   │   ├── validatePlan.ts
│   │   └── executePlan.ts
│   └── payments/
│       ├── filterPayments.ts
│       └── buildReport.ts
├── types/
│   └── domain.ts
└── main.tsx
```

Keep the parser, validator, executor, and payment filtering as pure functions where practical. The UI should orchestrate these functions rather than containing the domain rules inline.

## Domain model

Initial types should represent:

- `Payment`: synthetic ID, created timestamp, status, amount, currency, and failure reason.
- `UserIntent`: supported date range, status filter, grouping field, and report request.
- `WorkflowAction`: a discriminated union of allowed action types with validated parameters.
- `PlanValidation`: either an allowed plan or a denial with an explanation.
- `AuditEvent`: action label, outcome, timestamp, and safe details.

Use literal unions for statuses, group-by fields, and action names; do not make executable actions arbitrary strings.

## Intent parsing

Start with deterministic matching for the small set of required demo intents. Parsing should return either a typed intent or a structured error/clarification; it must never silently fill in a risky or ambiguous value.

An optional language-model experiment can later map text to the same typed intent schema. Validate all model output with a runtime schema and the same allow-list; never execute model-generated code or raw API calls. Keep the deterministic path available for a reliable demo.

## Authorization and safety

- Define an explicit allow-list in code.
- Use a read/report-only capability for the demo.
- Deny refunds, captures, status changes, customer mutations, and arbitrary actions.
- Require the user to review a proposed plan before execution.
- Require a second explicit confirmation for report export.
- Generate report output only from verified currently displayed results.
- Use only synthetic records and clearly label them as such.

The front-end permission check demonstrates product behavior; it is not a security boundary for a production service. A real system must enforce authorization on a trusted server.

## State and verification

The workflow executor receives current app state and a validated plan, then returns a new state plus audit events. Verify postconditions after applying the plan (e.g. all results match the requested status and date range). If a check fails, show a failed outcome and do not present the run as successful.

Manual filters and intent execution should call the same filter/group functions to prevent inconsistent behavior.

## Data handling

- Demo data is static and synthetic.
- Do not collect or persist names, card data, bank data, passwords, CVV, UPI PINs, or other real payment credentials.
- Avoid sending user-entered request text to external services in the MVP.
- Avoid logging arbitrary input where it could contain personal data.

## Deployment boundary

The initial app is a client-side prototype. If a backend is added later, define a narrow API for synthetic records and report generation, enforce permissions server-side, validate input, and keep secrets out of the browser bundle. Do not integrate a real payment system as part of this hackathon MVP.
