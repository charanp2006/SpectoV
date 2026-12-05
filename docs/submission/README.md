# IntentDesk — Submission Assets

**SpectoV National Hackathon · Web Development**

| Field | Value |
|---|---|
| Project title | IntentDesk |
| Full name | Charan P |
| Project ID | `SNH-WD-05` (the selected problem-statement ID) |
| Registration ID | Use the separate `SNH-XXXXX` value from the confirmation mail |
| Track | Web Development |

IntentDesk is a verified, read-only payment investigation workspace. A supported request becomes a typed, reviewable plan; the plan is validated against a read/report allow-list, applied to the real workspace state, independently verified, and recorded.

## Links

| Item | Link |
|---|---|
| Live app | https://intent-desk.charanp.tech/ |
| Source | https://github.com/charanp2006/SpectoV |
| Walkthrough video | To be added before submission |
| Submission deck (Drive) | Upload `IntentDesk-SNH26-Web-Format.pptx` and paste the view-only Drive link into the form |

Live deployment verified on 05 Dec 2026: `/`, `/access`, `/workspace`, and `/activity` return 200 and render signed out. The deployed bundle is clean. A later local fix makes direct `/activity` scroll to the audit panel; until it is redeployed, open `/workspace` and click **Activity**.

## Files

| File | Purpose |
|---|---|
| `IntentDesk-SNH26-Web-Format.pptx` | Official-format 6-slide submission deck, 16:9 |
| `IntentDesk-SpectoV.pdf` | 10-slide narrative deck, 16:9; use as a preview, not the form upload |
| `IntentDesk-SpectoV.html` | Editable source for the 10-slide narrative deck |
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
- [x] 10-slide narrative deck and rendered PDF.
- [x] Official-format 6-slide PPTX built, validated, and visually checked.
- [x] Deck cover includes full name and Project ID `SNH-WD-05`.
- [x] Typecheck, 14 tests, and production build.
- [x] SPA fallback configuration in the repository.
- [x] Commit and push `Dev`.
- [ ] Update `main` so the public source link matches the live app.
- [x] Redeploy and verify every clean route signed out.
- [ ] Redeploy the `/activity` auto-scroll fix and re-verify.
- [ ] Record the walkthrough (≤5 minutes) against the final build.
- [ ] Upload the PDF to Google Drive with view access and paste the link.
- [ ] Add the video link and complete the submission form.

## Deck rebuild

```bash
python scripts/generate-deck-pdf.py
```

The script writes `IntentDesk-SpectoV.pdf` beside the HTML and updates per-slide previews under `%TEMP%/opencode/intentdesk-deck`. The official-format PPTX is a separate 6-slide build and was validated with the `pptx` skill's office validator.

## Claims to avoid

- Real payment integration, real customer data, or a live provider.
- Authentication, accounts, production authorization, or tenant isolation.
- Production security, compliance, retention, or monitoring.
- General natural-language understanding or model-accuracy claims.
- A deployed-and-verified status until the public routes have actually been checked.
