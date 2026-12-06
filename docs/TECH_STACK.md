# Technology Stack — IntentDesk

## Runtime and language

| Technology | Version | Use | Why |
|---|---|---|---|
| React | 19.3 | UI and local state | Small, familiar component model for a single-page workspace |
| React DOM | 19.3 | Browser rendering | Required runtime for React |
| TypeScript | 7.0 | Domain and UI types | Strict contracts for intents, plans, actions, reports, and audit events |
| Vite | 8.4 | Dev server and bundle | Fast local workflow and a static production build |
| Vitest | 4.1 | Unit and workflow tests | Same toolchain as Vite, no browser required for domain rules |
| oxlint | 1.94 | Lint script | Fast static checks; independent of the production build |
| Phosphor Icons | 2.1 | Interface icons | Consistent icon set with tree-shakeable React imports |
| GSAP | 3.15 | Workspace entrance, panel transitions, pointer tilt | Small, deterministic presentation timeline with reduced-motion guards |
| Three.js | 0.187 | Ledger plaque on the workspace hero | Lightweight WebGL scene, dynamically imported only inside the workspace |
| Lenis | 1.3 | Smooth workspace scrolling and section navigation | Optional motion enhancement; disabled for reduced motion |
| Node.js | 25 | Local API runtime | Built-in `node:sqlite`, ESM, and modern test tooling |
| Express | 5.1 | HTTP API | Small typed route surface for read-only payments, workflow, report, and audit calls |
| zod | 4.1 | Request validation | Runtime validation for parameters and workflow bodies |
| helmet / cors / express-rate-limit | 8 / 2.8 / 8 | API hardening | Safe headers, configured CORS origin, and a 240 req/min limit |
| node:sqlite | built-in | Payments and audit store | No native database dependency or external database service |

No model API, authentication service, payment SDK, state-management library, or CSS
framework is used. GSAP, Three.js, and Lenis affect presentation only and never
participate in parsing, validation, execution, or reporting.

## Styling

- Plain CSS in `src/app/app.css` with semantic component classes.
- CSS custom properties for color, type, spacing, borders, and shadows.
- Theme switching through `data-theme="dark"` on the document root.
- Responsive breakpoints at 1100px, 960px, 720px, and 560px.
- `prefers-reduced-motion` disables transitions, count-up animation, GSAP timelines, pointer tilt, Lenis smoothing, and Three.js motion.
- Subtle gradients are limited to paper texture, the 3D art plaque, and depth cues; no external image dependencies, emoji, or stock illustrations are used.
- The Three.js chunk is dynamically imported and loaded only when the workspace renders.

### Typography

| Font | Source | Use |
|---|---|---|
| EB Garamond Variable | `@fontsource-variable/eb-garamond` | Display headings and editorial quotes |
| Instrument Sans Variable | `@fontsource-variable/instrument-sans` | Interface, tables, and body copy |
| IBM Plex Mono | `@fontsource/ibm-plex-mono` | Figures, IDs, stamps, metadata, keyboard hints |

Fonts are bundled locally through Fontsource. No Google Fonts request is required at runtime.

## Domain modules

| Module | Responsibility |
|---|---|
| `src/features/intent/parseIntent.ts` | Supported grammar, date/status/group/search extraction, denial and clarification |
| `src/features/intent/buildPlan.ts` | Typed plan from parsed intent, including action descriptions and assumptions |
| `src/features/intent/validatePlan.ts` | Runtime allow-list and parameter validation |
| `src/features/intent/executePlan.ts` | Apply validated plan to workspace state; produce verification and audit |
| `src/features/intent/describePlan.ts` | Human-readable summaries for review and reports |
| `src/features/payments/dateRange.ts` | Resolve `day`, `last`, `range`, and `all` ranges against a stable today |
| `src/features/payments/filterPayments.ts` | Shared filtering, grouping, verification, and view checks |
| `src/features/payments/buildReport.ts` | Verified report object plus JSON/CSV serialization |
| `src/data/payments.ts` | 34 synthetic payment records and stable demo snapshot |
| `src/app/storage.ts` | Versioned, validated audit cache |
| `src/app/routing.ts` | Workspace path and query encoding, parsing, and section routing |
| `src/lib/api.ts` | Typed API client, session header, health status, offline fallback |
| `src/lib/download.ts` | File download and clipboard helpers |
| `src/lib/format.ts` | Currency, number, time, percent, and initials formatting |
| `spectov-backend/src/http/` | Express app, routers, zod schemas, error handling (separate repository) |
| `spectov-backend/src/services/` | Payment queries, workflow execution, audit persistence |
| `spectov-backend/src/db/` | SQLite schema, seed, and reset |

## Data flow

```mermaid
flowchart LR
    A[Request] --> B[parseIntent / API]
    B --> C[buildPlan]
    C --> D[validatePlan]
    D --> E[Review]
    E --> F[executePlan / API]
    F --> G[filterPayments and verify]
    G --> H[buildReport]
    H --> I[JSON or CSV download]
    G --> J[(SQLite audit event)]
    F -. API offline .-> K[Bundled fallback ledger]
    K --> G
```

All domain functions are synchronous and deterministic. The API wraps them with HTTP
validation and SQLite reads/writes; the browser uses the same functions against
bundled records when the API is unavailable. The UI may animate counts, but those
animations do not affect the result.

## Testing

`tests/intent.test.ts` covers:

- full workflow plan for the scripted request;
- assumption for a status request with no date;
- clarification for an underspecified request;
- read-only denial for refund language;
- relative and explicit date parsing;
- payment-ID and customer search;
- group-by-reason execution;
- all-status search behavior;
- independent verification and tamper failure;
- report CSV escaping and JSON shape;
- routing round-trip;
- workflow stage progression and aggregate consistency.

Run frontend tests:

```bash
npm test
```

The API has 9 integration tests covering health, filtering, parsing, execution,
report preview, audit reads, session scoping, and read-only enforcement:

```bash
cd ../spectov-backend
npm test
```

Browser verification was performed separately with Python Playwright 1.65.3 driving the
installed Chrome, with the API online and stopped. That tooling is not a project dependency.

## Build and deployment

```bash
npm run dev       # local development
npm run typecheck # strict TypeScript
npm test          # domain/workflow tests
npm run lint      # oxlint (may be blocked by local policy)
npm run build     # static production bundle in dist/
npm run preview   # preview the built bundle
```

The frontend artifact is static and can be hosted on any static host with an SPA rewrite.
Set `VITE_API_BASE_URL` at build time to connect the API. The API runs on Node 22.5+
with `PORT`, `HOST`, `DATABASE_PATH`, `CORS_ORIGIN`, and `LOG_LEVEL`, or through the
included Dockerfile. There are no model, auth, or payment-provider secrets.

## Third-party disclosure

| Asset / tool | License | Use |
|---|---|---|
| React, React DOM | MIT | UI runtime |
| Vite | MIT | Development and build |
| TypeScript | Apache-2.0 | Language and compiler |
| Vitest | MIT | Tests |
| oxlint | MIT | Lint script |
| Phosphor Icons | MIT | Icons |
| GSAP and @gsap/react | GSAP Standard License | Workspace motion |
| Three.js | MIT | 3D ledger plaque |
| Lenis | MIT | Smooth workspace scrolling |
| Fontsource packaging | MIT | Font delivery |
| EB Garamond | SIL Open Font License 1.1 | Display type |
| Instrument Sans | SIL Open Font License 1.1 | UI type |
| IBM Plex Mono | SIL Open Font License 1.1 | Figure type |
| Express, zod, helmet, cors, express-rate-limit | MIT | Local API runtime and hardening |
| Node.js `node:sqlite` | MIT | SQLite access without native dependencies |
| Unslop design guidance (Damir Sokolovsky) | CC BY 4.0 | Design-direction guidance; no copied implementation |

## Browser support

Target modern Chromium, Firefox, and Safari. The app uses standard ES modules, CSS custom properties, `color-mix()`, `Intl`, `localStorage`, the Clipboard API with an `execCommand` fallback, and WebGL for the optional ledger plaque. If WebGL is unavailable the plaque is hidden; the workspace remains fully usable. No legacy-browser polyfills are included.
