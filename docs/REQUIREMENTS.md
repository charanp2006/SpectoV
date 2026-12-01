# Requirements and Acceptance Criteria

## Functional requirements

### FR-01 — Intent input

The user can enter a goal in plain language and submit it.

**Acceptance:** Empty input is rejected with a clear message. Supported requests result in a structured intent. Unsupported or ambiguous input results in a clarification message and no application-state change.

### FR-02 — Action plan

The system converts supported intent into a readable ordered list of typed actions.

**Acceptance:** The plan shows the date range, status filter, grouping field, and requested report action. No action outside the allow-list can be represented as executable.

### FR-03 — Review and cancel

The user can review the plan before it runs and cancel it.

**Acceptance:** Cancelling does not change filters, results, report state, or audit history as if execution had occurred.

### FR-04 — Permission validation

The system checks each action against the allowed action catalog and current user capability.

**Acceptance:** Blocked financial mutations are visibly denied and do not mutate payment records. Report export is unavailable until an explicit confirmation.

### FR-05 — Execute against application state

Allowed workflow actions update the actual payment workspace.

**Acceptance:** After execution, the filters and grouping controls reflect the plan, and visible results are derived from the filtered synthetic payment records.

### FR-06 — Verify result

The system checks that the output satisfies the requested constraints.

**Acceptance:** The result summary identifies the applied constraints and number of matching records. A failed postcondition produces an error state and is not reported as success.

### FR-07 — Report preview and export

The app can prepare a report preview from verified results.

**Acceptance:** The preview is generated from currently visible matching results. Export requires a separate user confirmation and creates a downloadable file only after confirmation.

### FR-08 — Audit history

The app records workflow actions and outcomes.

**Acceptance:** Each run shows ordered action names, outcome, and time. Denied/cancelled/failed actions are distinguishable from successful actions.

### FR-09 — Manual workflow

The user can reach the same filtered/grouped result using visible controls.

**Acceptance:** Manual and intent-driven paths use the same filtering and grouping logic so the demo comparison is fair.

### FR-10 — Public entry and demo access

The user can learn about IntentDesk on a public landing page and enter the workspace through a clearly labelled demo access screen.

**Acceptance:** The access screen opens the sample workspace without collecting credentials or claiming to authenticate a real account.

### FR-11 — Theme and navigation preferences

The user can switch between light and dark themes and collapse the desktop workspace sidebar.

**Acceptance:** Theme changes animate, remain consistent while navigating between app views, and respect reduced-motion preferences. The collapsed sidebar keeps its links accessible by name.

## Non-functional requirements

- TypeScript strict mode enabled.
- Responsive layout suitable for desktop presentation and narrower screens.
- Support light and dark color themes with reduced-motion accommodations.
- Core demo works without network access after dependencies are installed.
- Synthetic data only; no secrets or real customer/payment data in source or logs.
- Clear empty, loading, success, denied, and error states.
- Keyboard-operable form controls and visible focus.
- No arbitrary code execution or unrestricted model-generated actions.

## Hackathon deliverables

- Deployed, working web app (when a suitable hosting target is selected).
- Public source repository accessible to evaluators.
- Short demo video with synthetic data.
- README with setup and feature summary.
- Problem/solution description, architecture/workflow, technology stack, third-party tools disclosure, and limitations.
- Backups of project and required submission assets.
