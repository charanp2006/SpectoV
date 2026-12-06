# IntentDesk — Plan 2.0

Status: active, backend implemented
Updated: 2026-12-06
Deadline: submit by 2026-12-05 (user target)

## 1. Decision

IntentDesk is submitted in the **Web Development** track as a verified, read-only
payment investigation workspace with a **local Express + SQLite API** and a bundled
offline fallback.

The backend was approved and implemented after the frontend-only checkpoint. The parser,
plan builder, validator, executor, verifier, report builder, and audit contract stay
deterministic. The API is the primary data and audit source; the browser repeats the same
domain calls against bundled synthetic records when the API is unavailable.

What did **not** change:

- No payment provider, model call, API key, authentication service, or real customer data.
- No endpoint mutates a payment record; audit events are the only writes.
- The public static build is still usable if no API URL is configured.

## 2. Submission outcome

The submission package must contain:

1. A public, working deployed application with SPA routes.
2. A public GitHub repository for the deployed frontend and a separate public repository for the API source.
3. A slide deck (PPTX and/or PDF) in the official format.
4. A demo video of no more than 5 minutes.
5. The submission form fields, including Registration ID and Project ID.

The official form does not require a live-demo field, but the live URL belongs in the deck,
the video description, and the repository README.

## 3. Why the full-stack build is valid

| Official Web Development scope | IntentDesk evidence |
|---|---|
| Frontend application | React 19 + TypeScript + Vite; responsive landing, access, workspace, activity views |
| Web-based tool | A payment investigation tool that turns a request into a reviewable workflow |
| SaaS platform shape | Demo profile, workspace state, SQLite audit history, report export |
| Developer-platform thinking | Typed action catalog, runtime allow-list, shared domain core, verification contract |
| Full-stack implementation | Express 5 API, zod validation, SQLite payments and session audit events, Dockerfile |

What the project does **not** claim:

- Real payment-provider integration.
- Production authentication, tenant isolation, or authorization.
- Production compliance, retention, monitoring, or deployment hardening.
- General natural-language understanding.

## 4. Workstreams

### P0 — Repository and deployment

Current risk: the public frontend and API deployment states must be verified together before
submission. The public source link must match the submitted branch.

Actions:

- [x] Implement the local API under `../spectov-backend`.
- [x] Integrate the frontend API client with automatic offline fallback.
- [x] Confirm `vercel.json` and `public/_redirects` support direct frontend routes.
- [x] Verify `/`, `/access`, `/workspace`, and `/activity` return 200 signed out.
- [ ] Publish the companion API repository and add its public URL to the submission.
- [ ] Confirm the public frontend branch contains the deck and doc updates.
- [ ] Redeploy the `/activity` auto-scroll fix and confirm the deployed bundle matches local `dist`.
- [ ] Deploy the API, set `VITE_API_BASE_URL`, and verify **API connected** publicly, or keep the fallback-scope statement.
- [x] Record the live URL in README, deck, and submission notes.

Definition of done: a signed-out browser can open every route directly, reload it, and see
the current clean build; the API status claim in the form matches reality.

### P1 — Submission deck

Official content order:

1. Basic project information.
2. Problem statement and context.
3. Proposed solution.
4. Web Development track details.
5. Impact and demo summary.
6. Web Development checklist.
7. Links and closing.

Deck rules:

- One message per slide; no text-only slides.
- Use the IntentDesk palette: ink `#211c16`, paper `#f3efe6`, accent `#a63a2a`, plus the dark-theme accent `#de6a55`.
- Use current product screenshots, not mockups of features that do not exist.
- State the real stack: React UI → typed API client → Express read-only API → SQLite, with bundled fallback.
- Mention verification evidence: 14 frontend tests, 9 API tests, both builds, browser E2E online and offline.
- Include the live URL, GitHub URL, and demo video placeholder/URL.
- Include the full name and Project ID `SNH-WD-05` on the cover.

Deliverables:

- [x] `docs/submission/IntentDesk-SNH26-Web-Format.pptx` (official 6-slide format).
- [x] `docs/submission/IntentDesk-SpectoV.html` (narrative source).
- [x] `docs/submission/IntentDesk-SpectoV.pdf` (submission preview).
- [x] `docs/submission/README.md` with the asset index, field values, and links.
- [x] Final slide QA pass on the rendered PPTX and PDF.

Definition of done: the PPTX opens cleanly, every slide is legible at 100%, and the
checklist honestly describes the local API and production limits.

### P2 — Logo

Concept: **ID monogram → verified check**.

- Static mark: the **I** is the request, the **D** is the desk, and the accent check is verification.
- The mark is used in the landing header, access page, workspace header, error boundary, and favicon.
- No logo animation; the mark is a static SVG everywhere.
- The large mark sits on an ink tile so the light strokes and accent check remain legible in both themes.
- Verify at 16–24px in light and dark mode at desktop and 390px.

Deliverables:

- [x] `src/app/BrandMark.tsx` revised to the static ID monogram.
- [x] Updated `index.html` and `public/favicon.svg`.
- [x] Removed the Lottie asset, component, generator, dependency, and docs references.
- [x] Logo QA screenshots refreshed.
- [x] Verified at small sizes on light and dark surfaces.

Definition of done: the mark is legible at 16–24px and is static on every surface.

### P3 — Demo video

Target: 3:30–4:30, under the 5-minute limit.

- 0:00–0:20 problem.
- 0:20–0:35 demo access.
- 0:35–0:50 manual baseline.
- 0:50–1:20 build the plan.
- 1:20–1:50 run and verify.
- 1:50–2:20 report and export.
- 2:20–2:50 denied refund and audit trail.
- 2:50–3:20 architecture and honest limits.
- 3:20–3:40 close.

Recording rules: start the API and reset the seed, clean browser profile, light theme first,
1440px viewport, synthetic records only, say “synthetic” aloud, show the live URL.

### P4 — Documentation and QA

- [x] README: full-stack scope, local API setup, fallback, live URL, and submission links.
- [x] Architecture: React UI → API client → Express → SQLite with offline fallback.
- [x] Requirements: acceptance criteria include API read-only enforcement.
- [x] Project notes: capability map and submission traceability.
- [x] Demo script: API-online and API-offline paths.
- [x] Submission README: asset index, identity fields, form values, local verification.
- [x] Official PPTX updated with backend, database, API, and auth answers.
- [x] Narrative deck updated and PDF regenerated.
- [x] Screenshots refreshed with **API connected** and SQLite audit copy.
- [x] Frontend typecheck, 14 tests, build.
- [x] API typecheck, 9 tests, build.
- [x] Browser E2E with API online and stopped.
- [x] Attempt `npm run lint`; blocked by Windows Application Control on the native oxlint binding.
- [x] Visual QA: landing, access, workspace, activity, light/dark, desktop/mobile.

## 5. Official field mapping

| Official field | IntentDesk answer |
|---|---|
| Frontend | React 19.3, TypeScript 7.0, Vite 8.4, CSS, GSAP, Three.js, Lenis |
| Backend | Node.js 25, Express 5, TypeScript, zod 4, helmet, CORS, rate limiting |
| Database | SQLite via `node:sqlite`; 34 synthetic payments and session audit events |
| APIs | Local read-only REST API for payments, parsing, workflows, reports, and audit; no third-party runtime API |
| Authentication | None; demo-only access, no credentials collected, session header scopes audit |
| Hosting | Vercel static frontend with SPA rewrites; API on Node or via Dockerfile |
| Architecture | React UI → typed API client → Express read-only API → SQLite, with bundled fallback |
| Performance | Static bundle, lazy 3D accent, reduced-motion support, 240 req/min API limit |
| Libraries | React, Phosphor Icons, GSAP, Three.js, Lenis, Express, zod, node:sqlite, Vitest |
| Testing | Frontend typecheck + 14 tests + build; API typecheck + 9 tests + build; browser E2E |

## 6. Acceptance criteria

- [x] Public site opens signed out and every route reloads successfully.
- [ ] Current deployed bundle matches the latest local production bundle (`/activity` scroll fix pending redeploy).
- [x] README, decks, and video script agree on the verified read-only scope.
- [x] Official deck contains the required sections in order.
- [x] Local API primary path and offline fallback both verified.
- [x] Frontend and API checks pass; lint issue is documented.
- [ ] Video is under 5 minutes and shows the actual deployed app.
- [x] Logo works at 16–24px and is static.
- [x] No banned event copy remains in source or deployed assets.

## 7. Deferred production work

Do **not** add a model or real payment provider before submission. The remaining work is
production hardening, not another feature branch:

1. **Production authorization**
   - Replace demo access with real sessions, roles, and tenant claims.
   - Enforce tenant isolation on every API read and audit query.

2. **Payment-provider sandbox**
   - Add provider credentials only after a concrete integration decision.
   - Keep every mutation outside the IntentDesk read/report capability.

3. **Retention and monitoring**
   - Define audit retention and deletion policy.
   - Add structured logs, metrics, alerting, and a failure runbook.

4. **Deployment hardening**
   - Pin CORS origins, secret management, database backups, and migrations.
   - Run load and abuse tests against the rate limit.

Decision gate: complete only after submission. Until then, the backend column says the
local read-only API, and the auth/provider columns stay honest.

## 8. Order of execution

1. Update docs, official PPTX, narrative PDF, screenshots, and form values.
2. Run frontend and API checks.
3. Commit and push the submission branch.
4. Deploy or verify the frontend and API states.
5. Record the demo against the final build.
6. Upload the deck and video; paste the links into the form.
7. Submit.

## 9. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Deployed site stays stale | Judges see old copy and 404s | Redeploy from repo root; verify every route signed out |
| Frontend deployed without API | Header says Local fallback | Either deploy the API and set `VITE_API_BASE_URL`, or state the fallback scope honestly |
| Form claims a live API that is not public | Credibility loss | Verify `/api/health` publicly before ticking that box |
| Backend fields look unsupported | Lower scalability score | Publish the companion repository with its tests, endpoints, Dockerfile, and SQLite schema |
| Deck/video drift from actual app | Credibility loss | Capture screenshots and record from the deployed URL |
| Lint unavailable | Unverified style claims | Document the Windows Application Control block; do not claim it passes |

## 10. Current evidence

- Frontend `npm run typecheck`: pass.
- Frontend `npm test`: 14/14 pass.
- Frontend `npm run build`: pass.
- Frontend `npm run lint`: blocked by the local Windows Application Control policy on the native oxlint binding.
- API `npm run typecheck`: pass.
- API `npm test`: 9/9 pass.
- API `npm run build`: pass.
- API `npm run db:reset`: passes and restores 34 date-relative synthetic payments.
- Browser E2E online: **API connected**, plan → run → **API verified**, 5/5 checks.
- Browser E2E offline: **Local fallback**, local workflow completes.
- Live site: `/`, `/access`, `/workspace`, and `/activity` return 200 and render signed out.
- Local `/activity` auto-scroll is fixed; the public redeploy is pending.
- Official deck: 6 slides, backend architecture and checklist updated, visually checked.
- Narrative deck: 10 slides, PDF regenerated, previews checked.
- Submission assets: deck, PDF, screenshots, and asset README are present; the companion API repository URL, Drive link, and video link are pending.
