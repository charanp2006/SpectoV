# Demo and Presentation Script

Target length: 3–4 minutes. Use only synthetic records and rehearse from a clean browser session.

## 1. Introduce the user problem (20 seconds)

“A support analyst may need to open the payment area, choose a date, filter failed attempts, inspect reasons, and prepare a report. IntentDesk lets them state the goal and review the steps before the app acts.”

## 2. Show the manual baseline (30 seconds)

Use the visible controls to select today's failed payments and group them by reason. Count the interactions on screen; use the actual count in the comparison.

## 3. Submit the same goal (30 seconds)

Enter:

> Show today's failed payments, group them by reason, and prepare a report.

Show the recognized parameters and the proposed action plan. Point out that the application is not returning chat text only.

## 4. Review and execute (45 seconds)

Review the allow-listed steps, then execute. Show the actual filters changing, the matching payment rows, grouping, and the verified result count.

## 5. Show value and auditability (30 seconds)

Open the report preview and the action history. Explain that every step has an outcome, and that export has a separate confirmation step.

## 6. Demonstrate a safe failure (30 seconds)

Enter an unsupported or ambiguous request, or attempt a blocked financial mutation. Show the clarification/denial and confirm that the payment data did not change.

## 7. Explain engineering and limits (30 seconds)

Describe the flow: typed intent → plan → allow-list/permission validation → execution through app actions → postcondition verification → audit event. State clearly that the current build uses synthetic data and does not connect to payment providers.

## Demo readiness checklist

- [ ] Reset to a known starting state before recording/presenting.
- [ ] Use a stable connection only if the deployed site needs it.
- [ ] Keep a local build and a short backup recording available.
- [ ] Verify the demo link from a signed-out browser.
- [ ] Do not type actual personal/payment details.
- [ ] Explain which parts are implemented and which are future work.
- [ ] Do not claim a model, integration, or metric that is not present and verified.
