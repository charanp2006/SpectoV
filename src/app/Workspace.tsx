import { useMemo, useState, type FormEvent } from 'react'
import {
  ArrowCounterClockwise,
  ArrowRight,
  CalendarBlank,
  CaretDoubleLeft,
  CaretDoubleRight,
  CaretRight,
  Check,
  ClockCounterClockwise,
  FileArrowDown,
  FunnelSimple,
  MagnifyingGlass,
  SignOut,
  ShieldCheck,
  SquaresFour,
  WarningCircle,
  X,
} from '@phosphor-icons/react'
import ThemeToggle, { type Theme } from './ThemeToggle'
import { getDemoPayments, getTodayDate } from '../data/payments'
import { buildPlan } from '../features/intent/buildPlan'
import { executePlan } from '../features/intent/executePlan'
import { parseIntent } from '../features/intent/parseIntent'
import { validatePlan } from '../features/intent/validatePlan'
import { countByField, filterPayments } from '../features/payments/filterPayments'
import type {
  AuditEvent,
  GroupField,
  PaymentStatus,
  WorkflowPlan,
  WorkspaceFilters,
} from '../types/domain'

const initialPrompt =
  "Show today's failed payments, group them by reason, and prepare a report."

const demoPayments = getDemoPayments()

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

function formatTime(value: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`))
}

interface WorkspaceProps {
  theme: Theme
  onThemeToggle: () => void
}

function Workspace({ theme, onThemeToggle }: WorkspaceProps) {
  const today = getTodayDate()
  const [filters, setFilters] = useState<WorkspaceFilters>({
    date: today,
    status: 'Failed',
    groupBy: 'reason',
  })
  const [prompt, setPrompt] = useState('')
  const [pendingPlan, setPendingPlan] = useState<WorkflowPlan | null>(null)
  const [message, setMessage] = useState('')
  const [messageKind, setMessageKind] = useState<'info' | 'error'>('info')
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>([])
  const [reportReady, setReportReady] = useState(false)
  const [manualInteractions, setManualInteractions] = useState(0)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  const visiblePayments = useMemo(
    () => filterPayments(demoPayments, filters),
    [filters],
  )
  const groups = useMemo(
    () => countByField(visiblePayments, filters.groupBy),
    [visiblePayments, filters.groupBy],
  )
  const todayFailures = demoPayments.filter(
    (payment) =>
      payment.createdAt.slice(0, 10) === today && payment.status === 'Failed',
  ).length
  const successRate = Math.round(
    (demoPayments.filter((payment) => payment.status === 'Succeeded').length /
      demoPayments.length) *
      100,
  )

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const parsed = parseIntent(prompt)
    setPendingPlan(null)
    setReportReady(false)

    if (parsed.kind === 'denied') {
      setMessage(parsed.message)
      setMessageKind('error')
      setAuditEvents((events) => [
        makeUiAudit('Financial action denied', 'denied', parsed.message),
        ...events,
      ])
      return
    }

    if (parsed.kind === 'clarification') {
      setMessage(parsed.message)
      setMessageKind('info')
      return
    }

    const plan = buildPlan(parsed.intent, today)
    const validation = validatePlan(plan)
    if (!validation.allowed) {
      setMessage(validation.message)
      setMessageKind('error')
      return
    }

    setPendingPlan(plan)
    setMessage('Review the proposed steps before running this workflow.')
    setMessageKind('info')
  }

  function handleRunPlan() {
    if (!pendingPlan) return

    const result = executePlan(pendingPlan, demoPayments)
    if (result.kind === 'denied') {
      setMessage(result.message)
      setMessageKind('error')
      setAuditEvents((events) => [result.auditEvent, ...events])
      setPendingPlan(null)
      return
    }

    setFilters(result.execution.filters)
    setReportReady(result.execution.reportPrepared)
    setAuditEvents((events) => [...result.execution.auditEvents, ...events])
    setMessage(
      `Workflow verified. ${result.execution.payments.length} matching payment${result.execution.payments.length === 1 ? '' : 's'} found.`,
    )
    setMessageKind('info')
    setPendingPlan(null)
  }

  function updateManualFilter<Key extends keyof WorkspaceFilters>(
    key: Key,
    value: WorkspaceFilters[Key],
  ) {
    setFilters((current) => ({ ...current, [key]: value }))
    setManualInteractions((count) => count + 1)
    setReportReady(false)
  }

  function resetWorkspace() {
    setFilters({ date: today, status: 'Failed', groupBy: 'reason' })
    setPendingPlan(null)
    setReportReady(false)
    setMessage('')
  }

  function confirmExport() {
    const rows = visiblePayments.map((payment) => ({
      id: payment.id,
      date: payment.createdAt.slice(0, 10),
      status: payment.status,
      reason: payment.reason ?? '',
      amount: payment.amount,
      currency: payment.currency,
    }))
    const file = new Blob([JSON.stringify(rows, null, 2)], {
      type: 'application/json',
    })
    const href = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = href
    link.download = 'intentdesk-synthetic-report.json'
    link.click()
    URL.revokeObjectURL(href)
    setAuditEvents((events) => [
      makeUiAudit(
        'Export report',
        'success',
        'The synthetic report was exported after confirmation.',
      ),
      ...events,
    ])
    setMessage('Synthetic report exported.')
    setMessageKind('info')
  }

  function cancelPlan() {
    setPendingPlan(null)
    setMessage('Plan cancelled. Workspace data was not changed.')
    setMessageKind('info')
    setAuditEvents((events) => [
      makeUiAudit(
        'Workflow cancelled',
        'cancelled',
        'You cancelled before execution.',
      ),
      ...events,
    ])
  }

  return (
    <div className={`app-shell${sidebarCollapsed ? ' sidebar-collapsed' : ''}`}>
      <a className="skip-link" href="#main-content">Skip to content</a>

      <aside className="sidebar" id="workspace-sidebar">
        <div className="sidebar-header">
          <a className="brand" href="#workspace" aria-label="IntentDesk workspace">
            <span className="brand-mark"><SquaresFour size={22} weight="fill" /></span>
            <span className="brand-copy">
              <strong>IntentDesk</strong>
              <small>Payments workspace</small>
            </span>
          </a>
        </div>
        <div className="sidebar-section-row">
          <div className="sidebar-section-label">Workspace</div>
          <button
            className="icon-button sidebar-toggle"
            type="button"
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!sidebarCollapsed}
            aria-controls="workspace-sidebar"
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}
          >
            {sidebarCollapsed
              ? <CaretDoubleRight size={18} />
              : <CaretDoubleLeft size={18} />}
          </button>
        </div>

        <nav className="primary-nav" aria-label="Workspace navigation">
          <a className="nav-item active" href="#payments" aria-current="page" aria-label="Payments" title="Payments">
            <SquaresFour size={20} weight="regular" />
            <span>Payments</span>
          </a>
          <a className="nav-item" href="#activity" aria-label="Activity" title="Activity">
            <ClockCounterClockwise size={20} weight="regular" />
            <span>Activity</span>
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="local-data-note">
            <ShieldCheck size={18} weight="regular" />
            <span>Demo data stays in this browser</span>
          </div>
          <div className="profile">
            <div className="avatar" aria-hidden="true">AM</div>
            <div className="profile-copy">
              <strong>Alex Morgan</strong>
              <small>Support analyst</small>
            </div>
            <span className="profile-status" aria-label="Demo profile" />
          </div>
        </div>
      </aside>

      <main className="main-content" id="main-content">
        <header className="topbar">
          <div className="workspace-path">
            <span>Support workspace</span>
            <CaretRight size={14} />
            <strong>Payments</strong>
          </div>
          <div className="topbar-actions">
            <a className="topbar-signout" href="#home" aria-label="Exit demo workspace">
              <SignOut size={18} />
              <span>Exit demo</span>
            </a>
            <ThemeToggle theme={theme} onToggle={onThemeToggle} />
            <div className="environment-tag">
              <span className="environment-dot" />
              Synthetic workspace
            </div>
          </div>
        </header>

        <div className="page-content">
          <section className="page-heading">
            <div className="page-heading-copy">
              <p className="eyebrow">Daily review</p>
              <h1 className="heading-1">Payment investigations</h1>
              <p className="page-subtitle body-1">
                Review failed attempts and prepare a clear report without
                hunting through filters.
              </p>
            </div>
            <div className="heading-actions">
              <span className="review-date">
                <CalendarBlank size={18} />
                {formatDate(today)}
              </span>
              <button
                className="button button-secondary"
                onClick={resetWorkspace}
                type="button"
              >
                <ArrowCounterClockwise size={18} />
                Reset filters
              </button>
            </div>
          </section>

          <section className="summary-strip" aria-label="Payment summary">
            <div className="summary-lead">
              <span className="summary-marker"><WarningCircle size={20} weight="fill" /></span>
              <div>
                <strong>{todayFailures} failed today</strong>
                <span>Need a closer look</span>
              </div>
            </div>
            <div className="summary-stat">
              <span>Payment attempts</span>
              <strong>{demoPayments.length}</strong>
              <small>Across the demo dataset</small>
            </div>
            <div className="summary-stat">
              <span>Successful</span>
              <strong>{successRate}%</strong>
              <small>Across the demo dataset</small>
            </div>
            <p className="summary-disclaimer">Illustrative data only</p>
          </section>

          <section className="workbench">
            <div className="workspace-panel" id="payments">
              <div className="section-heading">
                <div>
                  <div className="table-title-row">
                    <h2 className="heading-3">Failed payments</h2>
                    <span className="result-count">{visiblePayments.length}</span>
                  </div>
                  <p>Filter and inspect the attempts in this queue.</p>
                </div>
                <button
                  className="button button-text"
                  onClick={() => {
                    setPrompt(initialPrompt)
                    setMessage('Example request added. Build a plan to review it.')
                    setMessageKind('info')
                    document.getElementById('intent-input')?.focus()
                  }}
                  type="button"
                >
                  <MagnifyingGlass size={18} />
                  Start an investigation
                </button>
              </div>

              <div className="filter-toolbar">
                <label className="filter-field">
                  <span>Date</span>
                  <span className="input-shell">
                    <CalendarBlank size={16} />
                    <input
                      aria-label="Filter by date"
                      type="date"
                      value={filters.date === 'all' ? '' : filters.date}
                      onChange={(event) =>
                        updateManualFilter('date', event.target.value || 'all')
                      }
                    />
                  </span>
                </label>
                <label className="filter-field">
                  <span>Status</span>
                  <span className="input-shell">
                    <FunnelSimple size={16} />
                    <select
                      aria-label="Filter by status"
                      value={filters.status}
                      onChange={(event) =>
                        updateManualFilter(
                          'status',
                          event.target.value as PaymentStatus | 'All',
                        )
                      }
                    >
                      <option>All</option>
                      <option>Failed</option>
                      <option>Succeeded</option>
                      <option>Pending</option>
                    </select>
                  </span>
                </label>
                <label className="filter-field">
                  <span>Group results by</span>
                  <span className="input-shell">
                    <SquaresFour size={16} />
                    <select
                      aria-label="Group by"
                      value={filters.groupBy}
                      onChange={(event) =>
                        updateManualFilter(
                          'groupBy',
                          event.target.value as GroupField,
                        )
                      }
                    >
                      <option value="reason">Failure reason</option>
                      <option value="status">Status</option>
                    </select>
                  </span>
                </label>
                <span className="interaction-counter">
                  {manualInteractions} manual changes
                </span>
              </div>

              <div className="group-summary" aria-label="Results grouped by reason">
                <div className="group-summary-heading">
                  <span>Results by {filters.groupBy === 'reason' ? 'failure reason' : 'status'}</span>
                  <span>{visiblePayments.length} records</span>
                </div>
                {groups.length > 0 ? (
                  <div className="group-list">
                    {groups.map((group) => (
                      <div className="group-row" key={group.label}>
                        <span className="group-indicator" />
                        <span>{group.label}</span>
                        <strong>{group.count}</strong>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="group-empty">No results to group for these filters.</p>
                )}
              </div>

              <div className="table-wrap">
                <table>
                  <caption className="sr-only">Filtered synthetic payment attempts</caption>
                  <thead>
                    <tr>
                      <th scope="col">Payment</th>
                      <th scope="col">Customer</th>
                      <th scope="col">Date and time</th>
                      <th scope="col">Status</th>
                      <th scope="col">Failure reason</th>
                      <th className="amount-cell" scope="col">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visiblePayments.map((payment) => (
                      <tr key={payment.id}>
                        <td><span className="payment-id">{payment.id}</span></td>
                        <td>
                          <span className="customer-cell">
                            <span className="customer-avatar" aria-hidden="true">
                              {payment.customer.split(' ').map((part) => part[0]).join('')}
                            </span>
                            {payment.customer}
                          </span>
                        </td>
                        <td>
                          <span className="date-cell">
                            {formatDate(payment.createdAt.slice(0, 10))}
                            <small>{formatTime(payment.createdAt)}</small>
                          </span>
                        </td>
                        <td><StatusBadge status={payment.status} /></td>
                        <td className={payment.reason ? '' : 'muted-cell'}>
                          {payment.reason ?? 'Not applicable'}
                        </td>
                        <td className="amount-cell">{formatCurrency(payment.amount)}</td>
                      </tr>
                    ))}
                    {visiblePayments.length === 0 && (
                      <tr>
                        <td className="empty-row" colSpan={6}>
                          No payments match these filters. Choose a different date or status.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="table-footer">
                <span>
                  Showing <strong>{visiblePayments.length}</strong> of {demoPayments.length} synthetic attempts
                </span>
                <span className="data-note"><span /> No live payment data</span>
              </div>
            </div>

            <aside className="intent-panel" aria-label="IntentDesk workflow">
              <div className="intent-panel-head">
                <span className="intent-mark"><SquaresFour size={20} weight="fill" /></span>
                <div>
                  <h2 className="heading-3">Describe the work</h2>
                  <p>Build a plan before changing the workspace.</p>
                </div>
              </div>

              <ol className="workflow-progress" aria-label="Workflow stages">
                <li className={pendingPlan || reportReady ? 'complete' : 'current'}>
                  <span>{pendingPlan || reportReady ? <Check size={14} /> : '1'}</span>
                  Describe
                </li>
                <li className={reportReady ? 'complete' : pendingPlan ? 'current' : ''}>
                  <span>{reportReady ? <Check size={14} /> : '2'}</span>
                  Review
                </li>
                <li className={reportReady ? 'complete' : ''}>
                  <span>{reportReady ? <Check size={14} /> : '3'}</span>
                  Run
                </li>
              </ol>

              <form className="intent-form" onSubmit={handleSubmit}>
                <label htmlFor="intent-input">What do you need to find?</label>
                <textarea
                  id="intent-input"
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  placeholder="Show today's failed payments, grouped by reason..."
                  rows={4}
                />
                <button
                  className="example-request"
                  onClick={() => setPrompt(initialPrompt)}
                  type="button"
                >
                  Use the example request
                </button>
                <button className="button button-primary run-button" type="submit">
                  Build review plan
                  <ArrowRight size={18} />
                </button>
              </form>

              {message && (
                <div className={`feedback-message ${messageKind}`} role="status">
                  {messageKind === 'error'
                    ? <WarningCircle size={18} weight="fill" />
                    : <Check size={18} weight="bold" />}
                  <p>{message}</p>
                </div>
              )}

              {pendingPlan && (
                <div className="plan-card">
                  <div className="plan-heading">
                    <strong>Review these steps</strong>
                    <span>{pendingPlan.actions.length} actions</span>
                  </div>
                  <ol>
                    {pendingPlan.actions.map((action, index) => (
                      <li key={`${action.type}-${index}`}>
                        <span className="step-number">{index + 1}</span>
                        <span>{describeAction(action)}</span>
                        <Check className="step-check" size={16} weight="bold" />
                      </li>
                    ))}
                  </ol>
                  <div className="plan-actions">
                    <button className="button button-quiet" onClick={cancelPlan} type="button">
                      <X size={17} />
                      Cancel
                    </button>
                    <button className="button button-confirm" onClick={handleRunPlan} type="button">
                      Run these steps
                      <ArrowRight size={17} />
                    </button>
                  </div>
                </div>
              )}

              {reportReady && (
                <div className="report-card" id="reports">
                  <div className="report-heading">
                    <FileArrowDown size={20} />
                    <div>
                      <strong>Report preview ready</strong>
                      <small>{visiblePayments.length} matching records</small>
                    </div>
                  </div>
                  <p>Export a JSON snapshot of these verified synthetic results.</p>
                  <button className="button button-export" onClick={confirmExport} type="button">
                    Confirm and export
                    <ArrowRight size={17} />
                  </button>
                </div>
              )}

              <div className="safety-note">
                <ShieldCheck size={18} />
                <p>Financial changes are blocked. You approve each report export.</p>
              </div>
            </aside>
          </section>

          <section className="audit-panel" id="activity">
            <div className="audit-heading">
              <div className="audit-title">
                <ClockCounterClockwise size={20} />
                <h2 className="heading-3">Workflow history</h2>
              </div>
              <span className="audit-count">{auditEvents.length} events</span>
            </div>
            <p className="audit-description">
              Every planned action and its outcome appears here.
            </p>
            {auditEvents.length === 0 ? (
              <div className="audit-empty">
                <span className="audit-empty-icon"><ClockCounterClockwise size={20} /></span>
                <div>
                  <strong>No workflow activity yet</strong>
                  <p>Build a review plan to see its steps recorded here.</p>
                </div>
              </div>
            ) : (
              <ol className="audit-list">
                {auditEvents.map((event) => (
                  <li key={event.id}>
                    <span className={`audit-status ${event.outcome}`}>
                      {event.outcome === 'success' ? <Check size={16} weight="bold" /> : <WarningCircle size={16} />}
                    </span>
                    <div className="audit-copy">
                      <strong>{event.label}</strong>
                      <small>{event.detail}</small>
                    </div>
                    <time>{formatTime(event.createdAt)}</time>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <footer className="page-footer">
            <span>IntentDesk uses synthetic records for this demonstration.</span>
            <span><ShieldCheck size={16} /> No payment provider is connected.</span>
          </footer>
        </div>
      </main>
    </div>
  )
}

function StatusBadge({ status }: { status: PaymentStatus }) {
  return <span className={`status-badge ${status.toLowerCase()}`}>{status}</span>
}

function describeAction(action: WorkflowPlan['actions'][number]): string {
  switch (action.type) {
    case 'set-date':
      return `Use date ${formatDate(action.value)}`
    case 'set-status':
      return `Filter ${action.value.toLowerCase()} payments`
    case 'group-by':
      return `Group by ${action.value}`
    case 'prepare-report':
      return 'Prepare a report preview'
  }
}

function makeUiAudit(
  label: string,
  outcome: AuditEvent['outcome'],
  detail: string,
): AuditEvent {
  return {
    id: `${Date.now()}-${label}`,
    label,
    outcome,
    detail,
    createdAt: new Date().toISOString(),
  }
}

export default Workspace
