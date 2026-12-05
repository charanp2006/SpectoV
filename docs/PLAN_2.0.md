# IntentDesk — Plan 2.0

Status: active
Updated: 2026-12-04
Deadline: submit by 2026-12-05 (user target)

## 1. Decision

IntentDesk is submitted in the **Web Development** track as a **frontend-only web application**.

The published track definition explicitly includes frontend applications, SaaS platforms, web-based tools, portals, and developer platforms. A backend is therefore optional, not a track requirement. IntentDesk stays honest about its scope: the parser, plan builder, validator, executor, verifier, report builder, and audit trail run in the browser against bundled synthetic data.

**No backend will be implemented until the trade-off is discussed and approved.** The backend workstream is deferred. Section 7 records the decision and the minimum shape a future backend would take.

## 2. Submission outcome

The submission package must contain:

1. A public, working deployed application with SPA routes.
2. A public GitHub repository containing the deployed source.
3. A slide deck (PPTX and/or PDF) in the official format.
4. A demo video of no more than 5 minutes.
5. The submission form fields, including Registration ID and Project ID.

The official form does not require a live-demo field, but the live URL belongs in the deck, the video description, and the repository README.

## 3. Why frontend-only is valid

| Official Web Development scope | IntentDesk evidence |
|---|---|
| Frontend application | React 19 + TypeScript + Vite; responsive landing, access, workspace, activity views |
| Web-based tool | A payment investigation tool that turns a request into a reviewable workflow |
| SaaS platform shape | Demo profile, workspace state, persisted audit history, report export |
| Developer-platform thinking | Typed action catalog, runtime allow-list, pure domain core, verification contract |
| Full-stack optionality | The domain boundary is explicit; a future server API can sit behind it without rewriting the UI |

What the project does **not** claim:

- Real payment-provider integration.
- Authentication or user accounts.
- Backend authorization or multi-tenancy.
- Production compliance, retention, or monitoring.
- General natural-language understanding.

## 4. Workstreams

### P0 — Repository and deployment

Current risk: the live site is deployed and clean, but `main` is 6 commits behind `Dev`; the public source link may not match the live app until `main` is updated. The deck, README identity updates, and the `/activity` auto-scroll fix are not committed yet.

Actions:

- [x] Commit and push the source build to `Dev` (`b9cc332`).
- [ ] Commit the deck, README, and `/activity` scroll updates, then push `Dev`.
- [ ] Update `main` (the public default branch) after approval.
- [x] Confirm `vercel.json` and `public/_redirects` are deployed from the repository root.
- [x] Redeploy on Vercel with build command `npm run build` and output directory `dist`.
- [x] Verify `/`, `/access`, `/workspace`, and `/activity` return 200 signed out.
- [ ] Redeploy the `/activity` auto-scroll fix and confirm the deployed bundle matches local `dist`.
- [x] Confirm the deployed bundle no longer contains `SNH`, `WD-05`, `hackathon`, `lottie`, or `WebIntentOS`.
- [x] Record the final live URL in README, deck, and submission notes.

Definition of done: a signed-out browser can open every route directly, reload it, and see the current clean build.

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
- State **“None by design”** for backend, database, API, and auth fields.
- Show the actual architecture: browser UI → deterministic domain core → bundled data/localStorage.
- Mention the current verification evidence: typecheck, 14 tests, production build.
- Include the live URL, GitHub URL, and demo video placeholder/URL.
- Include the full name and Project ID `SNH-WD-05` on the cover.

Deliverables:

- [x] `docs/submission/IntentDesk-SpectoV.html` (source).
- [x] `docs/submission/IntentDesk-SpectoV.pdf` (submission copy).
- [x] `docs/submission/README.md` with the asset index; Google Drive and video links are added once uploaded.
- [x] Final slide QA pass on the rendered PDF and previews.

Definition of done: the PDF opens cleanly, every slide is legible at 100%, and the checklist honestly describes the implementation.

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

Recording rules: clean browser profile, light theme first, 1440px viewport, synthetic records only, say “synthetic” aloud, show the live URL.

### P4 — Documentation and QA

- [x] README: UI-only scope, live URL, and submission doc links.
- [x] Architecture: explicit client-only boundary; future server API is deferred.
- [x] Requirements: acceptance criteria and current test count.
- [x] Project notes: capability map and submission traceability.
- [x] Demo script: current access flow and verified live route checks.
- [x] Submission README: asset index, identity fields, local verification, checklist answers.
- [x] Remove “deployment still pending” once the redeploy was verified.
- [x] Run `npm run typecheck`, `npm test`, and `npm run build`.
- [x] Attempt `npm run lint`; blocked by Windows Application Control on the native oxlint binding.
- [x] Visual QA: landing, access, workspace, activity, light/dark, desktop/mobile.

## 5. Official field mapping

| Official field | IntentDesk answer |
|---|---|
| Frontend | React 19, TypeScript, Vite, CSS, GSAP, Three.js, Lenis |
| Backend | None by design |
| Database | None; bundled synthetic dataset and localStorage audit history |
| APIs | None; no external network calls in the core demo |
| Authentication | None; demo-only access, no credentials collected |
| Hosting | Vercel static deployment with SPA rewrites |
| Architecture | Browser UI → typed domain core → local state |
| Performance | Static bundle, lazy-loaded 3D accent, reduced-motion support |
| Libraries | React, Phosphor Icons, GSAP, Three.js, Lenis, Fontsource |
| Testing | Typecheck, Vitest domain/routing tests, production build |

## 6. Acceptance criteria

- [x] Public site opens signed out and every route reloads successfully.
- [ ] Current deployed bundle matches the latest local production bundle (`/activity` scroll fix pending redeploy).
- [x] README, deck, and video agree on scope and links.
- [x] Deck contains the official sections in order.
- [ ] Video is under 5 minutes and shows the actual deployed app.
- [x] Logo works at 16–24px and is static.
- [x] No banned event copy remains in source or deployed assets.
- [x] Typecheck, tests, and build pass; lint issue is documented if still blocked.

## 7. Deferred backend decision

Do **not** start a backend now.

A future backend is only worth discussing if the goal changes from “credible hackathon prototype” to “production-shaped service”. If that happens, the minimum scope is:

1. **Read-only investigation API**
   - Serve synthetic or seeded payment records.
   - Accept the existing typed plan contract.
   - Enforce the read/report allow-list server-side.
   - Return the same verification checks and report payload.

2. **Authentication**
   - Replace demo access with a real session.
   - Add tenant and role claims.
   - Keep the client-side demo path behind a feature flag.

3. **Persistence**
   - Store audit events server-side.
   - Add retention and deletion policy.
   - Keep local storage as an offline cache, not the source of truth.

4. **Deployment and security**
   - Separate API origin, CORS policy, rate limits, request validation, logging.
   - Add provider sandbox credentials only after a payment-provider decision.
   - Add monitoring and a failure runbook.

5. **Cost and time**
   - This is post-submission work. It is not on the critical path for the deadline.

Decision gate: approved by the project owner after the submission. Until then, the backend column in every document says **None by design**.

## 8. Order of execution

1. Write Plan 2.0 and align docs.
2. Implement the static mark and favicon.
3. Apply the static mark across app surfaces and the favicon.
4. Build and run visual QA.
5. Capture screenshots for the deck.
6. Build the deck and export the PDF.
7. Update the demo script and submission notes.
8. Verify the repository state; ask for commit/push/redeploy approval.
9. Final signed-out deployment check.
10. Submit.

## 9. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Deployed site stays stale | Judges see old copy and 404s | Redeploy from repo root; verify every route signed out |
| Repo default branch lacks current work | Source link does not match demo | Push current branch and update `main` |
| Backend fields look incomplete | Lower scalability score | Explain “None by design” and show a credible deferred plan |
| Logo mark is unclear at small sizes | Weak identity in the nav and favicon | Static ID monogram tested at 16–24px on light and dark surfaces |
| Deck/video drift from actual app | Credibility loss | Capture screenshots and record from the deployed URL |
| Lint unavailable | Unverified style claims | Document the Windows Application Control block; do not claim it passes |

## 10. Current evidence

- `npm run typecheck`: pass.
- `npm test`: 14/14 pass.
- `npm run build`: pass.
- `npm run lint`: blocked by the local Windows Application Control policy on the native oxlint binding.
- Local source: no `fetch`, `axios`, `XMLHttpRequest`, `WebSocket`, `EventSource`, or API-key usage.
- Live site: `/`, `/access`, `/workspace`, and `/activity` return 200 and render signed out.
- Live bundle: clean, but the local `/activity` scroll fix still needs a redeploy.
- Local build: `/workspace` opens at the top; `/activity` scrolls to the audit panel.
- Submission deck: 10 pages, PDF rendered and slide-QA'd; cover includes full name and Project ID `SNH-WD-05`.
- Submission assets: deck, PDF, screenshots, and asset README are present; Drive and video links are pending.
