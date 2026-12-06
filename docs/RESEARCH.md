# IntentDesk market and user-value research

Scope: competitor and user-value landscape for the IntentDesk “intent-based web navigation” product, focused on 2024–2026. Research date: 2026-12-01. This is desk research plus source-code review, not user testing of IntentDesk itself.

## 1. Short answer

- Does the same idea already exist? **Parts of it do, and mature products cover most of the value proposition.** No product found is an exact clone of this specific combination (natural-language goal → typed plan → plan review → deterministic execution against the *same app's* filters → verification → audit trail, on synthetic payment data). However, Stripe's own AI surfaces already do natural-language payment investigation with sourced data and confirmation, and enterprise platforms already ship plan approval, allow-listing, traces, and audit logs.
- How unique is it? **Distinct as a product prototype; not unique as technology or product category.** The differentiator is the explicit, inspectable safety loop and the fact that the app's real UI state changes, not the parser or the workflow concept.
- How useful is it? **Useful as a demo and as a design pattern; limited as a product.** The underlying user need (fewer navigation steps, explainable automation) is well supported by adoption data. This specific prototype is deliberately not useful for real payment operations: 34 synthetic records, a small supported grammar, no provider integration, and no real auth. It does persist session audit events in local SQLite through a read-only API, but has no production tenancy or identity.
- Do users like and appreciate it? **Unknown for IntentDesk; no user testing exists.** Comparable governed-AI and natural-language-analytics products score well (roughly 4.4–4.7/5 on G2) and show real adoption, which suggests the *pattern* is appreciated, but that cannot be transferred to this prototype without testing.

## 2. Competitor landscape

| Category | Examples (2024–2026) | What they already do | Overlap with IntentDesk |
|---|---|---|---|
| Payment-provider AI assistants | Stripe Dashboard assistant; Stripe Console (private preview); Stripe MCP + Queries/Reports APIs; Stripe Sigma | Natural-language questions about payments, root-cause diagnosis, sourced answers, agent access to 300+ modelled tables, confirmation before consequential actions, reusable “skills” and conversation history | Directly overlaps the core use case. Stripe Console can find failed payments, group by decline reason, and act after confirmation. Stripe's docs stress inspectable SQL and verification. |
| Browser/computer-use agents | ChatGPT Work built-in browser + Chrome extension; Manus; Browser Use; Skyvern; Stagehand; Claude Computer Use | Autonomous multi-step navigation, form filling, downloads, reports; some offer human review steps and run timelines | Overlaps “intent-based web navigation” in the abstract, but these act through the GUI rather than through a typed, allow-listed workflow with deterministic verification. Several products have been retired or renamed, so the category is unstable. |
| Enterprise agent platforms with governance | Workato Agent Studio / Enterprise Skills; UiPath agentic automation + AI Trust Layer; ServiceNow AI Agents + AI Guardian; Salesforce Agentforce; Power Automate + Purview | Runtime guardrails, tool-level RBAC, human approval steps, policy-as-code, full prompt/tool/audit traces, SIEM export, independent certifications | Overlap on plan approval, allow-listing and audit trails. These are production-grade and multi-system; IntentDesk is single-app and front-end only. |
| Natural-language analytics / BI | ThoughtSpot Spotter, Tableau Next / Tableau Agent, Hex, G2 “Agentic Analytics” category | Ask business questions in plain language, get charts/answers, act on data; governed semantic layer | Overlaps “ask a goal, get a grouped result and report”. Users report faster answers but also need to sanity-check ambiguous phrasing and data modelling. |
| Workflow automation with AI | Zapier Agents, Make AI, n8n AI, Kissflow | Natural-language workflow construction, approvals, audit trails | Overlaps workflow generation and audit, but not the “change the current app's filters after plan review” interaction. |

Sources for this table: Stripe documentation and blog posts listed in section 6; Workato/UiPath/ServiceNow governance pages and comparison coverage; ThoughtSpot/Tableau G2 pages; 2026 browser-agent comparisons.

## 3. Uniqueness assessment

### Already commoditised (weak differentiation)

- Natural-language querying of business/payment data.
- Saving or exporting a grouped report.
- Audit logs, human approval, and tool allow-lists at enterprise scale.
- Browser agents that interpret a goal and click through a UI.

### Genuinely distinctive in this prototype

- **Plan as a first-class user object.** The user sees an ordered, typed list of actions and can cancel before anything changes. Many assistants summarise intent but do not expose an executable contract.
- **Deterministic core with a bounded local API.** No LLM, external API, or credential is needed. The primary path calls a read-only Express + SQLite API; the browser repeats the same domain calls against bundled records when the API is offline. The demo cannot produce a novel unsafe action because the action union is closed (`src/types/domain.ts:28–32`, `src/features/intent/validatePlan.ts:60–75`).
- **Same path for manual and intent workflows.** Both call `filterPayments`/`countByField` (`src/features/payments/filterPayments.ts:3–34`), so the comparison between manual and intent-driven work is fair.
- **Confirmation-gated export with a visible audit trail.** A second explicit click is required before any file is produced (`src/app/workspace/IntentPanel.tsx`, `src/app/storage.ts`). Audit events survive a reload, are validated on read, and are capped at 60.
- **Honest framing.** Landing, access, and workspace screens repeatedly state that data is synthetic and no payment provider is connected.

### Caveats that weaken the claim

- Verification is stronger than the original plan but not fully independent: the selected set and the expected set are both produced with `matchesPayment`, so the predicate itself is not proven by the check. The count, duplicate, group-reconciliation, and read-only-integrity checks add independent structure, and tests cover a tampered selection. A production system would verify against a separate query or source-of-truth snapshot.
- The access screen is an explicit demo route, not authentication; this is disclosed but must not be presented as a security control.
- Server-side permission enforcement and persistence exist in the local API, but production auth, tenant isolation, a real data source, and a multi-user story do not.

**Verdict:** the idea is not new; the *framing and pedagogical clarity* are. Position it as a demo of “safe, inspectable intent execution” rather than as a novel platform.

## 4. User usefulness and likability

### Why the underlying need is real

- McKinsey's 2026 global survey (1,719 respondents, 97 countries) reports 40% of large enterprises scaling AI agents, up from 27% the prior year; nearly nine in ten report regular AI use in at least one function. Adoption is broad but uneven.
- McKinsey's 2026 AI Trust Maturity Survey (~500 organisations) reports that nearly two-thirds cite security and risk concerns as the top barrier to scaling agentic AI; 74% flag inaccuracy and 72% cybersecurity as highly relevant risks. Only about a third report maturity level 3+ in governance and agentic-AI controls.
- This is precisely the gap IntentDesk demonstrates: make the plan visible, bound the actions, verify the result, and record what happened. The design is aligned with what the market says it needs.

### Evidence that comparable products are liked

- G2: ThoughtSpot 4.4/5 (369 reviews), Tableau 4.4/5 (~4,239 reviews), Workato 4.7/5 (858 reviews), UiPath 4.6/5 (7,735 reviews), ServiceNow 4.5/5 (2,017 reviews) in the enterprise AI-automation comparison.
- ThoughtSpot reports 133% year-over-year usage growth and that over 52% of customers actively used its agentic analyst by fiscal year end (vendor-reported, 2025).
- G2 reviewer themes for natural-language analytics: faster self-service answers (days → minutes) and reduced backlog, with recurring complaints about ambiguous phrasing, data-modelling effort, and the need to sanity-check results.

### What this means for IntentDesk

- **Likely appreciated in a product review context:** the flow is legible, the safety story is explicit, and the UI shows the plan and its effects. Reviewers/evaluators are likely to value the transparency.
- **Not yet validated with actual support analysts.** No interviews, usability sessions, task-completion measurements, or satisfaction scores exist. The project's own success measures call for recording real interaction counts rather than inventing percentages (`docs/PRODUCT_BRIEF.md:81–88`).
- **Practical usefulness today is low** outside the demo: a small supported grammar, 34 records, a local read-only API, no real auth, and no provider. The value is in proving a workflow pattern, not in replacing an analyst.

### Suggested validation plan (cheap, credible)

1. Run 5–8 moderated tasks with support analysts: one manual, one intent-driven, one ambiguous, one denied mutation, one cancelled plan. Record completion time, error count, and whether participants could explain what the workflow did.
2. Ask two Likert questions after each run: “I could tell what the workflow would do before it ran” and “I trust the result shown.” Compare with the manual path.
3. Instrument the interaction counter already present in the UI and export it with the report, so the “fewer steps” claim is measured, not asserted.
4. Test the failure case explicitly: show a failed verification and confirm users notice it. Verification failure is covered by unit tests but has no deliberate tamper control in the demo UI.

## 5. Improvements completed and remaining

Completed after the first research pass:

1. **Verification is real enough to fail closed.** The executor recomputes expected rows, checks false positives/negatives, unique count, group reconciliation, and read-only integrity. A tampered selection fails a test.
2. **Mutation denial is narrower.** Refund, capture, delete, retry, and status-change language is denied; read-only mentions of "refund reason" remain allowed.
3. **Workflow progress is honest.** Successful non-report runs complete without pretending a report exists; manual changes reset; audit events distinguish success, denial, cancellation, and failure.
4. **Export and routing are hardened.** The download anchor is attached before click, object URLs are revoked after a delay, clipboard has a fallback, and workspace filters and sections round-trip through the URL.
5. **Drift is reduced.** The landing page and docs now describe the implemented scope; the workspace and report use the same pure functions; the dataset is 34 records.
6. **Design and accessibility improved.** The ledger-room visual system, responsive layout, themes, reduced-motion support, and keyboard shortcuts are implemented.

Still open for a production version:

- Production authentication, authorization, and tenant isolation.
- A production-hardened read-only payment API with retention, monitoring, and backups.
- Independent verification against a separate source of truth.
- A measured study with support analysts.
- Deployment and a recorded walkthrough for the release.
## 6. Sources

- Stripe Dashboard assistant: https://docs.stripe.com/assistant
- Stripe Console (private preview): https://docs.stripe.com/dashboard/console
- Stripe: analyze data directly with your agent: https://stripe.com/blog/analyze-your-stripe-data-directly-with-your-agent
- Stripe: connect Stripe to an AI agent (MCP, permissions): https://docs.stripe.com/data/analyze-with-ai
- Stripe Sessions 2026 announcements: https://stripe.com/blog/everything-we-announced-at-sessions-2026
- Workato runtime governance: https://www.workato.com/the-connector/how-to-govern-ai-agents-at-runtime/
- Workato security/governance platform: https://www.workato.com/platform/security
- UiPath AI Trust Layer: https://www.uipath.com/platform/agentic-automation/foundation
- Enterprise audit-trail comparison (G2 ratings): https://kissflow.com/workflow/enterprise-ai-automation-platforms-with-audit-trail/
- ServiceNow plan review / AI Guardian summary: https://spiritt.ai/resources/guides/best-enterprise-ai-agent-platforms
- Browser agents 2026 comparison: https://browser-use.com/best-web-agents and https://resources.rework.com/tools/ai-agents/best-ai-browser-agents-2026
- McKinsey State of AI 2026: https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai
- McKinsey AI Trust 2026: https://www.mckinsey.com/capabilities/tech-and-ai/our-insights/tech-forward/state-of-ai-trust-in-2026-shifting-to-the-agentic-era
- ThoughtSpot adoption (vendor-reported): https://www.thoughtspot.com/press-releases/thoughtspot-doubles-user-adoption-on-surging-agentic-analytics-demand
- ThoughtSpot G2 reviews: https://www.g2.com/products/thoughtspot/reviews
- Tableau G2 reviews: https://www.g2.com/products/tableau/reviews
- G2 Agentic Analytics category: https://vendor.g2.com/categories/agentic-analytics
