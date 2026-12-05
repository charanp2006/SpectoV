# IntentDesk — Submission Assets

**SpectoV National Hackathon · Web Development**

IntentDesk is a verified, read-only payment investigation workspace. A supported request becomes a typed, reviewable plan; the plan is validated against a read/report allow-list, applied to the real workspace state, independently verified, and recorded.

## Links

| Item | Link |
|---|---|
| Live app | https://intent-desk.charanp.tech/ |
| Source | https://github.com/charanp2006/SpectoV |
| Walkthrough video | To be added before submission |
| Submission deck (Drive) | Upload this folder's PDF and paste the view-only Drive link into the form |

The public host still needs a redeploy from the current source for the clean paths (`/access`, `/workspace`, `/activity`) and current build to be live. Do not treat the deployed link as verified until every route has been opened signed out.

## Files

| File | Purpose |
|---|---|
| `IntentDesk-SpectoV.pdf` | 10-slide submission deck, 16:9 |
| `IntentDesk-SpectoV.html` | Editable deck source |
| `screenshots/` | Current desktop, mobile, light/dark, workflow, report, and denial captures |
| `../../scripts/generate-deck-pdf.py` | Rebuilds the PDF and slide previews from the HTML |

## Product summary

The analyst asks for today's failed payments grouped by reason, plus a report. IntentDesk shows the actions before running them, changes the actual workspace filters, recomputes the result, and keeps an audit record. A refund request is denied at parse time and again by the runtime allow-list; no payment record changes. The audit trail shows success, denial, cancellation, and failure outcomes.

The demo is deterministic and local: React 19 + TypeScript + Vite, a typed domain core, bundled synthetic records, and localStorage audit history. There is **no model call, backend, database, API key, authentication service, or payment provider**. That is the scope, not a missing feature.

## Frontend-only checklist answers

| Field | Answer |
|---|---|
| Backend | None by design |
| Database | None; bundled synthetic data and localStorage |
| APIs | None; no network request in the core workflow |
| Authentication | None; demo-only access, no credentials collected |
| Hosting | Static Vercel deployment with SPA rewrites |
| Testing | Typecheck, 14 Vitest tests, production build |

## Local verification

```bash
npm install
npm run typecheck
npm test
npm run build
npm run dev
```

Expected workflow:

1. Open `/`, then `/access` → **Enter demo workspace**.
2. Run: “Show today's failed payments, group them by reason, and prepare a report.”
3. Inspect the plan, workspace delta, verification checks, report preview, and export.
4. Submit “Refund PAY-8041” and confirm the read-only denial.
5. Open `/activity` and confirm the ordered audit trail.

`npm run lint` is blocked on this machine by Windows Application Control on the native oxlint binding. Do not claim lint passes; typecheck, tests, and build are the recorded checks.

## Submission status

- [x] Local source cleaned of old event copy.
- [x] Static ID-monogram identity mark and favicon.
- [x] Current screenshot set.
- [x] 10-slide deck and rendered PDF.
- [x] Typecheck, 14 tests, and production build.
- [x] SPA fallback configuration in the repository.
- [ ] Commit, push, and update `main`.
- [ ] Redeploy and verify every clean route signed out.
- [ ] Record the walkthrough (≤5 minutes) against the final build.
- [ ] Upload the PDF to Google Drive with view access and paste the link.
- [ ] Add the video link and complete the submission form.

## Deck rebuild

```bash
python scripts/generate-deck-pdf.py
```

The script writes `IntentDesk-SpectoV.pdf` beside the HTML and updates per-slide previews under `%TEMP%/opencode/intentdesk-deck`.

## Claims to avoid

- Real payment integration, real customer data, or a live provider.
- Authentication, accounts, production authorization, or tenant isolation.
- Production security, compliance, retention, or monitoring.
- General natural-language understanding or model-accuracy claims.
- A deployed-and-verified status until the public routes have actually been checked.
