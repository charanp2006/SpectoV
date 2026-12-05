import { useRef, type FormEvent, type KeyboardEvent } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import {
  ArrowRight,
  Check,
  Copy,
  FileArrowDown,
  ShieldCheck,
  WarningCircle,
  X,
} from '@phosphor-icons/react'
import BrandMark from '../BrandMark'
import {
  describeCapability,
  describeWorkflowAction,
  describeWorkspaceDelta,
} from '../../features/intent/describePlan'
import { reportSummaryLine } from '../../features/payments/buildReport'
import type {
  ReportPayload,
  VerificationReport,
  WorkflowPlan,
  WorkspaceFilters,
} from '../../types/domain'
import { formatCurrency, formatTimestamp } from '../../lib/format'
import type { WorkflowStageView } from './workflowStage'

gsap.registerPlugin(useGSAP)

export interface LastRunSummary {
  count: number
  verification: VerificationReport
  reportPrepared: boolean
}

interface IntentPanelProps {
  prompt: string
  onPromptChange: (value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void
  message: string
  messageKind: 'info' | 'error' | 'success'
  pendingPlan: WorkflowPlan | null
  filters: WorkspaceFilters
  stages: WorkflowStageView
  lastRun: LastRunSummary | null
  report: ReportPayload | null
  onRun: () => void
  onCancel: () => void
  onUseExample: () => void
  onScenario: (prompt: string) => void
  onPrepareReport: () => void
  onExport: (format: 'json' | 'csv') => void
  onCopyPlan: () => void
  onCopyReport: () => void
}

const scenarios = [
  {
    label: 'Today’s failures',
    prompt: "Show today's failed payments, grouped by reason, and prepare a report.",
  },
  {
    label: 'Last 7 days',
    prompt: "Show failed payments from the last 7 days, grouped by reason.",
  },
  {
    label: 'Find a payment',
    prompt: 'Find PAY-8041 and show its status and failure reason.',
  },
  {
    label: 'Refund request',
    prompt: "Refund today's failed payment for Kabir Shah.",
  },
]

function IntentPanel({
  prompt,
  onPromptChange,
  onSubmit,
  onKeyDown,
  message,
  messageKind,
  pendingPlan,
  filters,
  stages,
  lastRun,
  report,
  onRun,
  onCancel,
  onUseExample,
  onScenario,
  onPrepareReport,
  onExport,
  onCopyPlan,
  onCopyReport,
}: IntentPanelProps) {
  const outputRef = useRef<HTMLDivElement>(null)
  const outputState = pendingPlan
    ? 'Plan ready'
    : report
      ? 'Report ready'
      : lastRun
        ? 'Run complete'
        : 'Awaiting request'

  useGSAP(
    () => {
      const media = gsap.matchMedia()
      media.add('(prefers-reduced-motion: no-preference)', () => {
        const active = outputRef.current?.querySelector(
          '.plan-card, .report-card, .run-complete, .bench-idle',
        )
        if (!active) return

        gsap.fromTo(
          active,
          { y: 16, opacity: 0, rotateX: -5 },
          {
            y: 0,
            opacity: 1,
            rotateX: 0,
            duration: 0.44,
            ease: 'power3.out',
          },
        )

        const items = active.querySelectorAll(
          '.plan-steps li, .report-meta > div, .bench-checklist span',
        )
        if (items.length > 0) {
          gsap.fromTo(
            items,
            { y: 8, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.32,
              stagger: 0.035,
              delay: 0.08,
              ease: 'power2.out',
            },
          )
        }
      })

      return () => media.revert()
    },
    {
      scope: outputRef,
      dependencies: [pendingPlan, report, lastRun],
      revertOnUpdate: true,
    },
  )

  return (
    <section className="command-panel" id="intent-panel" aria-label="IntentDesk workflow">
      <div className="command-head">
        <div className="command-title">
          <span className="intent-mark"><BrandMark size={20} /></span>
          <div>
            <p className="panel-kicker">Intent console</p>
            <h2>Ask the ledger</h2>
          </div>
        </div>

        <ol className="workflow-progress command-progress" aria-label="Workflow stages">
          {stages.steps.map((step, index) => (
            <li
              className={step.state}
              key={step.label}
              aria-current={step.state === 'current' ? 'step' : undefined}
            >
              <span>
                {step.state === 'complete'
                  ? <Check size={13} weight="bold" />
                  : index + 1}
              </span>
              {step.label}
            </li>
          ))}
        </ol>

        <span className="capability-chip">Read-only</span>
      </div>

      <div className="command-grid">
        <div className="command-form-col">
          <p className="panel-intro">
            Describe the investigation in plain language. IntentDesk turns it
            into a short, reviewed plan before touching the synthetic ledger.
          </p>

          <form className="intent-form command-form" onSubmit={onSubmit}>
            <label htmlFor="intent-input">What do you need to find?</label>
            <div className="intent-input-wrap">
              <textarea
                id="intent-input"
                value={prompt}
                onChange={(event) => onPromptChange(event.target.value.slice(0, 280))}
                onKeyDown={onKeyDown}
                placeholder="Show today's failed payments, grouped by reason…"
                rows={5}
                maxLength={280}
                aria-describedby="intent-help"
              />
              <span className="char-count">{prompt.length}/280</span>
            </div>
            <p className="intent-help" id="intent-help">
              Include a date, status, customer, or payment ID. Press Ctrl or ⌘ + Enter to build.
            </p>

            <div className="scenario-row" aria-label="Example requests">
              <span>Try</span>
              {scenarios.map((scenario) => (
                <button
                  className="scenario-chip"
                  type="button"
                  key={scenario.label}
                  onClick={() => onScenario(scenario.prompt)}
                >
                  {scenario.label}
                </button>
              ))}
            </div>

            <div className="command-submit-row">
              <button className="button button-accent run-button" type="submit">
                Build review plan
                <ArrowRight size={17} />
              </button>
              <button className="example-request" onClick={onUseExample} type="button">
                Use the full example
              </button>
            </div>
          </form>

          {message && (
            <div
              className={`feedback-message ${messageKind}`}
              role={messageKind === 'error' ? 'alert' : 'status'}
            >
              {messageKind === 'error'
                ? <WarningCircle size={17} weight="fill" />
                : <Check size={17} weight="bold" />}
              <p>{message}</p>
            </div>
          )}
        </div>

        <div className="command-output" ref={outputRef}>
          <div className="command-output-head">
            <span className="panel-kicker">Workbench</span>
            <span className="command-output-state">{outputState}</span>
          </div>

          <div className="command-output-body">
            {pendingPlan && (
              <div className="plan-card">
                <div className="plan-heading">
                  <div>
                    <span className="panel-kicker">Step 2</span>
                    <strong>Review the plan</strong>
                  </div>
                  <span>{pendingPlan.actions.length} actions</span>
                </div>

                {pendingPlan.intent.assumptions.length > 0 && (
                  <ul className="assumption-list">
                    {pendingPlan.intent.assumptions.map((assumption) => (
                      <li key={assumption}>{assumption}</li>
                    ))}
                  </ul>
                )}

                {(() => {
                  const delta = describeWorkspaceDelta(filters, pendingPlan)
                  return (
                    <div className="plan-delta">
                      <span className="panel-kicker">Workspace change</span>
                      {delta.length === 0 ? (
                        <p className="plan-delta-empty">Filters already match this plan.</p>
                      ) : (
                        <ul>
                          {delta.map((item) => (
                            <li key={item.label}>
                              <span>{item.label}</span>
                              <span className="delta-from">{item.from}</span>
                              <ArrowRight size={11} />
                              <span className="delta-to">{item.to}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )
                })()}

                <ol className="plan-steps">
                  {pendingPlan.actions.map((action, index) => (
                    <li key={`${action.type}-${index}`}>
                      <span className="step-number">{String(index + 1).padStart(2, '0')}</span>
                      <span className="step-copy">
                        <span>{describeWorkflowAction(action)}</span>
                        <code>{describeCapability(action)}</code>
                      </span>
                      <Check className="step-check" size={15} weight="bold" />
                    </li>
                  ))}
                </ol>

                <div className="plan-actions">
                  <button className="button button-quiet" onClick={onCopyPlan} type="button">
                    <Copy size={15} />
                    Copy plan
                  </button>
                  <span className="plan-actions-spacer" />
                  <button className="button button-quiet" onClick={onCancel} type="button">
                    <X size={15} />
                    Cancel
                  </button>
                  <button className="button button-confirm" onClick={onRun} type="button">
                    Run plan
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            )}

            {report && (
              <div className="report-card" id="reports">
                <div className="report-heading">
                  <div>
                    <span className="panel-kicker">Report preview</span>
                    <strong>{reportSummaryLine(report)}</strong>
                  </div>
                  <span className="verified-mark"><Check size={13} weight="bold" /> Verified</span>
                </div>
                <p className="report-request">“{report.request}”</p>
                <dl className="report-meta">
                  <div><dt>Date</dt><dd>{report.filters.date}</dd></div>
                  <div><dt>Status</dt><dd>{report.filters.status}</dd></div>
                  <div><dt>Grouped by</dt><dd>{report.filters.groupBy}</dd></div>
                  <div><dt>Generated</dt><dd>{formatTimestamp(report.generatedAt)}</dd></div>
                </dl>
                <div className="report-summary-grid">
                  <div>
                    <span>Rows</span>
                    <strong>{report.summary.count}</strong>
                  </div>
                  <div>
                    <span>Amount</span>
                    <strong>{formatCurrency(report.summary.totalAmount)}</strong>
                  </div>
                  <div>
                    <span>Checks</span>
                    <strong>
                      {report.verification.checks.filter((check) => check.passed).length}
                      /{report.verification.checks.length}
                    </strong>
                  </div>
                  <div>
                    <span>Writes</span>
                    <strong>0</strong>
                  </div>
                </div>
                <div className="report-actions">
                  <button className="button button-accent" onClick={() => onExport('json')} type="button">
                    <FileArrowDown size={16} />
                    Download JSON
                  </button>
                  <button className="button button-secondary" onClick={() => onExport('csv')} type="button">
                    <FileArrowDown size={16} />
                    CSV
                  </button>
                  <button className="button button-quiet report-copy" onClick={onCopyReport} type="button">
                    <Copy size={15} />
                    Copy JSON
                  </button>
                </div>
                <p className="report-note">
                  Synthetic data. Export is explicit; no payment provider is connected.
                </p>
              </div>
            )}

            {lastRun && !report && !pendingPlan && (
              <div className="run-complete">
                <div className="run-complete-head">
                  <span className="verified-mark"><Check size={14} weight="bold" /> Verified</span>
                  <span>{lastRun.verification.checks.filter((check) => check.passed).length}/{lastRun.verification.checks.length} checks</span>
                </div>
                <strong>
                  {lastRun.count} record{lastRun.count === 1 ? '' : 's'} checked against the filters.
                </strong>
                <p>
                  No false positives, no omitted matches, and no payment record changed.
                </p>
                <button className="button button-secondary" onClick={onPrepareReport} type="button">
                  <FileArrowDown size={16} />
                  Prepare a report from this view
                </button>
              </div>
            )}

            {!pendingPlan && !report && !lastRun && (
              <div className="bench-idle">
                <div className="bench-stack" aria-hidden="true">
                  <span>01</span>
                  <span>02</span>
                  <span>03</span>
                </div>
                <p className="panel-kicker">Workbench empty</p>
                <strong>Your review plan will land here.</strong>
                <p>
                  Ask for a filtered view, a receipt lookup, or a report. Nothing
                  runs until you approve the plan.
                </p>
                <div className="bench-checklist">
                  <span><Check size={12} weight="bold" /> Read-only plan</span>
                  <span><Check size={12} weight="bold" /> Explicit run</span>
                  <span><Check size={12} weight="bold" /> Audited result</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="command-safety">
        <ShieldCheck size={17} />
        <p>Refunds, captures, deletes, and status changes are blocked.</p>
        <span>The only write is the audit trail.</span>
      </div>
    </section>
  )
}

export default IntentPanel
