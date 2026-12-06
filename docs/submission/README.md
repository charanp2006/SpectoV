# IntentDesk — Submission Assets

**SpectoV National Hackathon · Web Development**

| Field | Value |
|---|---|
| Project title | IntentDesk |
| Full name | Charan P |
| Project ID | `SNH-WD-05` (the selected problem-statement ID) |
| Registration ID | Use the separate `SNH-XXXXX` value from the confirmation mail |
| Track | Web Development |

IntentDesk is a verified, read-only payment investigation workspace. A supported request becomes a typed, reviewable plan; the plan is validated against a read/report allow-list, applied to the real workspace state, independently verified, and recorded. The submission includes a local Express + SQLite API in a separate companion repository and a bundled fallback ledger in the frontend repository.

## Links

| Item | Link |
|---|---|
| Live app | https://intent-desk.charanp.tech/ |
| Source | https://github.com/charanp2006/SpectoV |
| Backend source | Separate companion repository (public URL pending publication) |
| Local API path | `../spectov-backend` beside the frontend checkout |
| Walkthrough video | To be added before submission |
| Submission deck (Drive) | Upload `IntentDesk-SNH26-Web-Format.pptx` and paste the view-only Drive link into the form |

Live deployment verified on 05 Dec 2026: `/`, `/access`, `/workspace`, and `/activity` return 200 and render signed out. The public static build uses the bundled fallback ledger until `VITE_API_BASE_URL` points at a deployed API. A later local fix makes direct `/activity` scroll to the audit panel; until it is redeployed, open `/workspace` and click **Activity**.

## Files

| File | Purpose |
|---|---|
| `IntentDesk-SNH26-Web-Format.pptx` | Official-format 6-slide submission deck, 16:9 |
| `IntentDesk-SpectoV.pdf` | 10-slide narrative deck, 16:9; use as a preview, not the form upload |
| `IntentDesk-SpectoV.html` | Editable source for the 10-slide narrative deck |
| `screenshots/` | Current desktop, mobile, light/dark, workflow, report, and denial captures |
| `../../scripts/generate-deck-pdf.py` | Rebuilds the PDF and slide previews from the HTML |
| Companion API repository | Separate public repository, URL pending; local README is `../../../spectov-backend/README.md` |

## Product summary

The analyst asks for today's failed payments grouped by reason, plus a report. IntentDesk shows the actions before running them, changes the actual workspace filters, recomputes the result, and keeps an audit record. A refund request is denied at parse time, by the runtime allow-list, and by the API; no payment record changes. The audit trail shows success, denial, cancellation, and failure outcomes.

The demo is deterministic and local:

- **Frontend:** React 19 + TypeScript + Vite, a typed domain core, API client, and bundled fallback ledger.
- **API:** Node 25 + Express 5 + `node:sqlite`, serving 34 synthetic payments over read-only routes.
- **Data:** SQLite payments and session audit events; localStorage is a browser cache, not the source of truth.
- **No model call, API key, authentication service, or payment provider.** That is the scope, not a missing feature.

## Submission form values

| Field | Answer |
|---|---|
| Frontend | React 19.3, TypeScript 7.0, Vite 8.4, CSS, GSAP, Three.js, Lenis, Phosphor Icons |
| Backend | Node.js 25, Express 5, TypeScript, zod 4, helmet, CORS, rate limiting |
| Database | SQLite via `node:sqlite`; 34 synthetic payments and session audit events |
| APIs | Local read-only REST API (`/api/payments`, `/api/intent/parse`, `/api/workflows/execute`, `/api/reports/preview`, `/api/audit`); no third-party runtime API |
| Authentication | None; demo-only access screen, no credentials collected, session header for audit scoping |
| Hosting | Vercel static frontend with SPA rewrites; API runnable on Node or via included Dockerfile |
| Architecture | React UI → typed domain core / API client → Express read-only API → SQLite |
| Performance | Static frontend bundle; lazy Three.js accent; reduced-motion support; 240 req/min API limit |
| Testing | Frontend typecheck, 14 Vitest tests, production build; API typecheck, 9 integration tests, build; browser E2E online and offline |
| Read-only guarantee | Parser denial, runtime allow-list, server-side validation, and before/after SQLite snapshot check |
| Live API status | Local API verified; public site falls back gracefully until a deployed API URL is configured |

## Local verification

```bash
# Terminal 1 — API (clone the companion repository beside this checkout)
cd ../spectov-backend
npm install
npm run typecheck
npm test
npm run build
npm run dev

# Terminal 2 — frontend
npm install
npm run typecheck
npm test
npm run build
npm run dev
```

Expected workflow:

1. Open `/`, then `/access` → **Enter demo workspace**.
2. Confirm the header reads **API connected**.
3. Run: “Show today's failed payments, group them by reason, and prepare a report.”
4. Inspect the plan, workspace delta, verification checks, report preview, and export.
5. Submit “Refund PAY-8041” and confirm the read-only denial.
6. Open `/activity` and confirm the ordered audit trail.
7. Stop the API and reload: the header reads **Local fallback** and the same workflow completes in the browser.

`npm run lint` is blocked on this machine by Windows Application Control on the native oxlint binding. Do not claim lint passes; typecheck, tests, builds, and browser E2E are the recorded checks.

## Submission status

- [x] Local source cleaned of old event copy.
- [x] Static ID-monogram identity mark and favicon.
- [x] Current screenshot set.
- [x] 10-slide narrative deck and rendered PDF.
- [x] Official-format 6-slide PPTX built, validated, and visually checked.
- [x] Deck cover includes full name and Project ID `SNH-WD-05`.
- [x] Local Express + SQLite API with read-only guarantees and audit persistence.
- [x] Frontend API integration with automatic offline fallback.
- [x] Frontend typecheck, 14 tests, and production build.
- [x] API typecheck, 9 tests, and production build.
- [x] Browser E2E verified with API online and offline.
- [x] SPA fallback configuration in the repository.
- [ ] Commit and push the updated frontend source and docs.
- [ ] Publish the companion API repository and add its public URL here and in the form.
- [ ] Update `main` so the public source link matches the live app.
- [x] Redeploy and verify every clean route signed out.
- [ ] Redeploy the `/activity` auto-scroll fix and re-verify.
- [ ] Deploy the API and set `VITE_API_BASE_URL`, or keep the fallback-scope statement.
- [ ] Record the walkthrough (≤5 minutes) against the final build.
- [ ] Upload the official PPTX (and PDF preview if useful) to Google Drive with view access and paste the link.
- [ ] Add the video link and complete the submission form.

## Deck rebuild

```bash
python scripts/generate-deck-pdf.py
```

The script writes `IntentDesk-SpectoV.pdf` beside the HTML and updates per-slide previews under `%TEMP%/opencode/intentdesk-deck`. The official-format PPTX is a separate 6-slide build and was validated with the `pptx` skill's office validator.

## Claims to avoid

- Real payment integration, real customer data, or a live provider.
- Production authentication, authorization, or tenant isolation.
- Production security, compliance, retention, or monitoring.
- General natural-language understanding or model-accuracy claims.
- A deployed-and-verified API status until a public API URL has actually been checked.
- Claiming the public site is running against the API when it is using the fallback.
- Claiming the backend source is in the frontend repository; it is published separately.
