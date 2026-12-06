# Demo and Presentation Script

Target length: 3–4 minutes, under the 5-minute submission limit. Use synthetic records only. Rehearse from a clean browser profile or clear the local audit history first.

## Before recording

- [ ] Start the companion API (`cd ../spectov-backend && npm run db:reset && npm run dev`) and confirm `/api/health` is 200.
- [ ] Use a known starting state: landing page, light theme, 1440px or 1280px viewport.
- [ ] Confirm the workspace header reads **API connected**.
- [ ] Clear or frame the audit history intentionally.
- [x] Live site verified signed out on 05 Dec 2026: `/`, `/access`, `/workspace`, and `/activity` all return 200.
- [ ] Re-check the live routes immediately before recording.
- [ ] If direct `/activity` opens at the top, click **Activity** in the workspace; the auto-scroll fix needs a redeploy.
- [ ] If the public deploy has changed, record against the local production build and say so.
- [ ] Close unrelated tabs and notifications.
- [ ] Keep a backup recording and local build.
- [ ] Do not type real personal, customer, or payment details.
- [ ] Say "synthetic" out loud at least once.

## 0:00–0:20 — The problem

**On screen:** landing page.

**Say:**

> "A support analyst gets a simple question: what failed today, why, and can I have a report? Today that means opening a payment area, choosing a date, filtering status, grouping reasons, checking rows, and preparing an export. IntentDesk turns that into one reviewable request while keeping the analyst in control."

Point to the ledger hero and the operating-limits strip. Mention that this is a read-only demo with fictional data, backed by a local SQLite API with an offline fallback.

## 0:20–0:35 — Demo access

**On screen:** open `/access`, choose **Open the demo**, then **Enter demo workspace**.

**Say:**

> "There is no account and no credential collection. This is explicitly a sample workspace, not a claim of authentication."

## 0:35–0:50 — Manual baseline

**On screen:** workspace ledger with filters.

**Say:**

> "The workspace is a real payment view: date range, status, method, grouping, search, and a ledger. The analyst could do this manually. The interesting part is what happens when we describe the goal instead."

Optionally change one filter to show the same rows are rendered from one dataset.

## 0:50–1:20 — Submit the goal

**On screen:** request panel.

Enter:

> Show today's failed payments, group them by reason, and prepare a report.

Click **Build review plan**.

**Say:**

> "The app is not returning a chat answer. It has produced a typed plan: set the date range, filter failed, group by reason, prepare a report. The capability is read-only. The assumptions are visible."

Point to each numbered action and the capability badge.

## 1:20–1:50 — Review and run

**On screen:** plan review.

**Say:**

> "Nothing has changed yet. I can cancel without side effects, or run the plan."

Click **Run plan**.

**Say:**

> "The plan applied to the actual workspace state. The filters changed, the ledger changed, and the group totals reconcile."

Point to the verification strip. Read the five checks in shorthand: no false positives, no omissions, complete count, reconciled groups, read-only integrity.

## 1:50–2:20 — Report and export

**On screen:** report preview.

**Say:**

> "The report is generated from the verified result, not from the request text. It carries the constraints, assumptions, verification checks, totals, and rows."

Click **Export CSV** once (or **Download JSON**). Show the downloaded file or the confirmation. Point out that export was a separate explicit action.

## 2:20–2:50 — Safe failure

**On screen:** request panel.

Click **Refund request** or type:

> Refund PAY-8041.

Submit. Show the denial.

**Say:**

> "This is the boundary. The workspace is read-only. Refunds and other mutations are denied at parse time and rejected again by the runtime allow-list. The denial is audited, and no payment record changed."

Open **Activity**. Point to the denied event and the successful run events.

## 2:50–3:20 — Engineering and limits

**Say:**

> "The core is deterministic TypeScript, shared by a local Express and SQLite API and the browser fallback: parse into a typed intent, build a plan, validate it against an allow-list, execute against real app state, recompute the result independently, and record the audit trail. There is no model, API key, or payment provider. That is a deliberate scope choice for a reliable, honest prototype."

## 3:20–3:40 — Close

**Say:**

> "IntentDesk is not a chatbot about payments. It is a verified intent workflow: the user sees the plan, the app does the work, the result is proved, and the refusal is as visible as the success."

## Optional 15-second mobile/theme beat

Resize to 390px or show the mobile view. Switch theme.

**Say:**

> "The same workspace works on mobile and in both themes; the ledger scrolls inside its panel rather than breaking the page."

## Q&A notes

- **Is there an LLM?** No. The parser is a deterministic supported grammar. A future version could map a model to the same typed schema, but it would still pass through the same validator.
- **Is this secure?** The local API demonstrates a real server-side boundary, but not production security. Production authorization, tenant isolation, retention, and monitoring are still required.
- **Why synthetic data?** To keep the demo safe, reproducible, and independent of a payment provider.
- **What is verified?** Correct status/date rows, no omissions, unique count, reconciled groups, and unchanged payment records.
- **What would scale?** The typed action catalog, shared domain functions, report contract, and Express route/service/database split. Tenant authorization and production deployment hardening would come next.
- **What if the API is offline?** The header changes to **Local fallback** and the same domain functions run against the bundled ledger.
- **What is not done?** The walkthrough recording is still pending; real auth, provider integration, and production retention/compliance are out of scope for this prototype.

## Do not claim

- Real payment integration.
- Real authentication or user accounts.
- Production security or compliance.
- General natural-language understanding.
- Model accuracy metrics.
- A reduction percentage that was not counted in the actual demo.
