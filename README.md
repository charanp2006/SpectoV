# SpectoV — IntentDesk

An individual SNH'26 Web Development project for **WD-05: WebIntentOS — Intent-Based Web Navigation**.

IntentDesk is a goal-driven payment investigation workspace. Instead of making support analysts manually visit pages and apply filters, it turns a supported request into a reviewable workflow, executes that workflow against the app's real state, verifies the result, and records an audit trail.

> **Prototype notice:** The initial build uses synthetic demonstration data. It is not connected to a payment provider and must not be used to process real customer or payment information.

## Project status

The prototype includes a public product landing page, an explicitly demo-only access screen, and a working payment investigation workspace. It supports light and dark themes, responsive navigation, and the original reviewable intent workflow. The scope, architecture, development sequence, requirements, and demo script are in [`docs/`](docs/).

## Quick start

Requirements: Node.js 22.18+ and npm.

```bash
npm install
npm run dev
```

Run checks:

```bash
npm run typecheck
npm run build
```

## First demo flow

1. Type: `Show today's failed payments, group them by reason, and prepare a report.`
2. Review the parsed intent and proposed actions.
3. Execute the allowed read/report workflow.
4. Review the grouped synthetic results and report preview.
5. Inspect the action history and try an unsupported request to see safe clarification.

## Project map

```text
SpectoV/
├── docs/                 Product brief, architecture, requirements, guide, demo
├── public/               Static assets
├── src/
│   ├── app/              App composition and UI
│   ├── data/             Synthetic demo records
│   ├── features/intent/  Intent parsing, validation, execution, audit events
│   ├── features/payments/Payment workspace and report logic
│   ├── types/            Shared domain types
│   └── main.tsx          Browser entry point
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Product and implementation docs

- [Product brief](docs/PRODUCT_BRIEF.md)
- [Requirements and acceptance criteria](docs/REQUIREMENTS.md)
- [Architecture and safety boundaries](docs/ARCHITECTURE.md)
- [Implementation guide](docs/IMPLEMENTATION_GUIDE.md)
- [Demo/presentation script](docs/DEMO_SCRIPT.md)

## Hackathon alignment

The site publishes a common rubric for all tracks; it does not publish separate scoring weights for individual problem statements. This project targets WD-05 requirements: intent interpretation, workflow generation, permission validation, application-state execution, state verification, failure handling, and an auditable action history. See the [official Web Development track](https://snh.hiringspectov.com/tracks/web-dev/) and [Official Rules](https://snh.hiringspectov.com/rules/).

## Data and privacy

All records are synthetic and bundled with the app. Demo access is not real authentication: no account is created, and no credentials are requested or stored. Do not enter real payment credentials, personal information, or confidential business data. The prototype should clearly show each planned action and keep consequential actions behind explicit confirmation.

## License

No license has been selected yet. Do not assume the project is open source until a license is added.
