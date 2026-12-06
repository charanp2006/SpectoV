# Product Brief — IntentDesk

Status: deployed and verified prototype; demo video pending.

## One-line pitch

IntentDesk lets a support analyst investigate failed payments by describing the goal, then safely turns that goal into visible, verifiable actions in the payment workspace.

## Problem

Support analysts often need to navigate several pages, choose filters, inspect failure reasons, and prepare a report just to answer a basic operational question. This makes routine work slower and requires users to understand the application's information architecture before they can act.

## Target user

An operations or customer-support analyst reviewing a queue of payment attempts and preparing a summary for follow-up. The prototype uses fictional data and does not connect to real payment systems.

## Proposed solution

The user enters a request in natural language. IntentDesk converts a small supported subset into a typed action plan, checks each action against an allow-list and permissions, shows the plan, executes it through a local read-only API or bundled fallback, verifies the result, and records what happened.

```mermaid
flowchart LR
    A[Landing page] --> B[Demo access]
    B --> C[Describe the investigation]
    C --> D[Review the typed plan]
    D --> E{Allowed?}
    E -->|yes| F[Execute against workspace]
    E -->|no| G[Explain the read-only boundary]
    F --> H[Verify the result]
    H --> I[Prepare report]
    I --> J[Export on confirmation]
    G --> K[Audit the denial]
    F --> K
    J --> K
```

### Example request

> Show today's failed payments, group them by reason, and prepare a report.

### What the prototype does

1. Explains the product and its safety limits on a public landing page.
2. Opens a demo workspace through a screen that does not request credentials or create an account.
3. Recognizes the supported task and its parameters, plus searches and supported date variants.
4. Builds a readable typed plan: set date range, filter failed status, group by reason, prepare report.
5. Allows the analyst to review or cancel the plan.
6. Applies filters and grouping to 34 synthetic payment records through a local Express + SQLite API, with an automatic bundled fallback.
7. Recomputes the result independently and checks for false positives, omissions, count completeness, reconciled groups, and read-only integrity.
8. Presents a report preview; JSON/CSV export requires explicit confirmation.
9. Adds each action and outcome to a timestamped session audit history in SQLite, including denials and cancellations.
10. Denies refunds, captures, deletes, retries, and other mutations rather than pretending to execute them.

## User value

- Fewer navigation and filtering steps for a common investigation.
- Users can see and correct the plan before it runs.
- The normal application UI changes, instead of receiving chat text alone.
- The result is checked against the requested criteria.
- The history makes the automated workflow explainable.

## Goals

- Deliver one polished, end-to-end investigation flow suitable for a live demo.
- Make supported intents deterministic and transparent.
- Demonstrate permission checks, confirmation, state verification, and failure handling.
- Measure the manual and intent-based workflows on the same demo data.

## Non-goals

- Real payment processing, refunds, or external provider integrations.
- Universal natural-language understanding or arbitrary agent behavior.
- Production authentication, tenant authorization, or real customer records. Demo access is a front-end sample flow; audit events are scoped by a demo session header, not a verified identity.
- Automatically executing irreversible or financial actions.
- Claiming production-grade security, compliance, or AI accuracy.

## MVP scope

### Supported requests

1. “Show today's failed payments, group them by reason, and prepare a report.”
2. “Show failed payments from [date] and group them by [reason/status].”
3. “Find PAY-8041” or “Find the payment for Aisha.”
4. “Show pending payments from all dates” and similar status/date variants.
5. A deliberately unsupported or ambiguous request that prompts clarification rather than guessing.
6. A refund/delete/capture/retry request that is denied and audited.

The parser rejects unsupported date ranges, grouping fields, empty searches, and action types with a helpful message.

### Allowed actions

- Set a supported date range.
- Filter synthetic payments by status.
- Group the filtered results by an allow-listed field.
- Prepare a report preview.
- Export a report only after the user confirms.

### Explicitly blocked actions

- Changing payment status, issuing refunds, capturing payments, or modifying customer records.
- Arbitrary URLs, arbitrary API calls, SQL, shell commands, or generated executable code.

## Success measures

- The core intent succeeds end-to-end on the local API and on bundled synthetic data when the API is offline.
- For the scripted demo request, the workflow returns only records matching the selected date and failed status.
- Independent verification confirms no false positives, no omissions, complete counts, reconciled groups, and unchanged records.
- Every executed step appears in the audit history with outcome and useful details.
- Unsupported or denied actions do not mutate application state.
- The intent path takes fewer user interactions than the manual path in the demo; record actual counts rather than inventing a percentage.
- The project can be explained honestly, including limitations and the absence of real payment integration.

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| It looks like a chatbot overlay | Show the plan, change real app filters, display matching results, verify state, and create an audit trail. |
| Natural-language parsing is brittle | Support a small explicit grammar and ask for clarification when not understood. |
| Dangerous action execution | Use typed allow-listed actions; block financial mutations; require explicit export confirmation. |
| Demo data looks unrealistic | Include varied dates, statuses, amounts, and failure reasons, all clearly marked synthetic. |
| Demo network or model dependency fails | The local API is primary and the bundled fallback completes the same workflow; model integration is not required. |

## Differentiation

The product is not “ask an AI chatbot about payments.” Its key behavior is translating a user goal into an inspectable, permission-checked workflow that changes the actual workspace, proves its result, and records an audit trail.
