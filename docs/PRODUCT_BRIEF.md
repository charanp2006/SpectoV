# Product Brief — IntentDesk

## One-line pitch

IntentDesk lets a support analyst investigate failed payments by describing the goal, then safely turns that goal into visible, verifiable actions in the payment workspace.

## Problem

Support analysts often need to navigate several pages, choose filters, inspect failure reasons, and prepare a report just to answer a basic operational question. This makes routine work slower and requires users to understand the application's information architecture before they can act.

## Target user

An operations or customer-support analyst reviewing a queue of payment attempts and preparing a summary for follow-up. The hackathon prototype uses fictional data and does not connect to real payment systems.

## Proposed solution

The user enters a request in natural language. IntentDesk converts a small supported subset into a typed action plan, checks each action against an allow-list and permissions, shows the plan, executes it through the application's ordinary state changes, verifies the result, and records what happened.

### Example request

> Show today's failed payments, group them by reason, and prepare a report.

### What the prototype does

1. Explains the product and its safety limits on a public landing page.
2. Opens a demo workspace through a screen that does not request credentials or create an account.
3. Recognizes the supported task and its parameters.
4. Builds a readable plan: set date range, filter failed status, group by reason, prepare report preview.
5. Allows the analyst to review or cancel the plan.
6. Applies filters and grouping to synthetic payment records.
7. Verifies that the result matches the requested status/date constraints.
8. Presents a report preview; export requires explicit confirmation.
9. Adds each action and outcome to a timestamped audit history.

## User value

- Fewer navigation and filtering steps for a common investigation.
- Users can see and correct the plan before it runs.
- The normal application UI changes, instead of receiving chat text alone.
- The result is checked against the requested criteria.
- The history makes the automated workflow explainable.

## Goals

- Deliver one polished, end-to-end WD-05 flow suitable for a live demo.
- Make supported intents deterministic and transparent.
- Demonstrate permission checks, confirmation, state verification, and failure handling.
- Measure the manual and intent-based workflows on the same demo data.

## Non-goals

- Real payment processing, refunds, or external provider integrations.
- Universal natural-language understanding or arbitrary agent behavior.
- Real authentication, multi-tenant production deployment, or real customer records. Demo access is a front-end sample flow only.
- Automatically executing irreversible or financial actions.
- Claiming production-grade security, compliance, or AI accuracy.

## MVP scope

### Supported requests

1. “Show today's failed payments, group them by reason, and prepare a report.”
2. “Show failed payments from [date] and group them by [reason/status].”
3. A deliberately unsupported or ambiguous request that prompts clarification rather than guessing.

The parser should reject unsupported date ranges, grouping fields, and action types with a helpful message.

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

- The core intent succeeds end-to-end on bundled synthetic data.
- For the scripted demo request, the workflow returns only records matching the selected date and failed status.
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
| Demo network or model dependency fails | Keep the MVP deterministic and local; model integration is optional, not required. |

## Differentiation

The product is not “ask an AI chatbot about payments.” Its key behavior is translating a user goal into an inspectable, permission-checked workflow that changes the actual workspace, proves its result, and records an audit trail.
