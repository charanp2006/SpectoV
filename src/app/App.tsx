import { useMemo, useState, type FormEvent } from 'react'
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
  return new Date(value).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

function App() {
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

  const visiblePayments = useMemo(
    () => filterPayments(demoPayments, filters),
    [filters],
  )
  const groups = useMemo(
    () => countByField(visiblePayments, filters.groupBy),
    [visiblePayments, filters.groupBy],
  )
  const todayFailures = demoPayments.filter(
    (payment) => payment.createdAt.slice(0, 10) === today && payment.status === 'Failed',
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
      makeUiAudit('Export report', 'success', 'User confirmed the synthetic report export.'),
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
      makeUiAudit('Workflow cancelled', 'cancelled', 'The user cancelled before execution.'),
      ...events,
    ])
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="IntentDesk home">
          <span className="brand-mark">ID</span>
          <span>
            <strong>IntentDesk</strong>
            <small>by SpectoV</small>
          </span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <nav aria-label="Main navigation">
          <a className="nav-item active" href="#payments">
            <span className="nav-icon">▦</span>
            Payments
          </a>
          <a className="nav-item" href="#reports" onClick={(event) => event.preventDefault()}>
            <span className="nav-icon">▤</span>
            Reports
            <span className="nav-soon">DEMO</span>
          </a>
          <a className="nav-item" href="#activity">
            <span className="nav-icon">◷</span>
            Activity
          </a>
        </nav>
        <div className="sidebar-bottom">
          <div className="synthetic-tag"><span /> Synthetic data only</div>
          <div className="profile">
            <div className="avatar">AM</div>
            <div><strong>Alex Morgan</strong><small>Support analyst</small></div>
            <span className="profile-more">···</span>
          </div>
        </div>
      </aside>

      <main className="main-content" id="payments">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> Payments</div>
          <div className="topbar-right">
            <span className="demo-badge"><span /> DEMO ENVIRONMENT</span>
            <button className="icon-button" aria-label="Notifications">♧</button>
            <div className="top-avatar">AM</div>
          </div>
        </header>

        <div className="page-content">
          <section className="page-heading">
            <div>
              <p className="eyebrow">PAYMENT OPERATIONS</p>
              <h1>Payment investigations</h1>
              <p className="page-subtitle">A clearer path from question to verified answer.</p>
            </div>
            <button className="button button-secondary" onClick={() => {
              setFilters({ date: today, status: 'Failed', groupBy: 'reason' })
              setPendingPlan(null)
              setReportReady(false)
              setMessage('')
            }}>
              <span className="button-plus">+</span> Reset workspace
            </button>
          </section>

          <div className="metric-grid" aria-label="Payment overview">
            <MetricCard label="Failed today" value={String(todayFailures).padStart(2, '0')} note="Needs review" tone="orange" icon="!" />
            <MetricCard label="Success rate" value={`${successRate}%`} note="Across demo data" tone="green" icon="↗" />
            <MetricCard label="Payment attempts" value={String(demoPayments.length).padStart(2, '0')} note="Synthetic records" tone="blue" icon="▦" />
          </div>

          <section className="workbench">
            <div className="workspace-panel">
              <div className="section-heading">
                <div>
                  <div className="heading-with-icon"><span className="section-icon">▤</span><h2>Payment attempts</h2></div>
                  <p>Review and investigate transactions across your workspace.</p>
                </div>
                <button className="button button-primary" onClick={() => {
                  setPrompt(initialPrompt)
                  setMessage('Example request loaded. Submit it to build a plan.')
                  setMessageKind('info')
                }}>
                  <span className="button-plus">+</span> New investigation
                </button>
              </div>

              <div className="filter-toolbar">
                <label className="filter-field">
                  <span>Date</span>
                  <input
                    aria-label="Filter by date"
                    type="date"
                    value={filters.date === 'all' ? '' : filters.date}
                    onChange={(event) => updateManualFilter('date', event.target.value || 'all')}
                  />
                </label>
                <label className="filter-field">
                  <span>Status</span>
                  <select
                    aria-label="Filter by status"
                    value={filters.status}
                    onChange={(event) => updateManualFilter('status', event.target.value as PaymentStatus | 'All')}
                  >
                    <option>All</option>
                    <option>Failed</option>
                    <option>Succeeded</option>
                    <option>Pending</option>
                  </select>
                </label>
                <label className="filter-field group-field">
                  <span>Group by</span>
                  <select
                    aria-label="Group by"
                    value={filters.groupBy}
                    onChange={(event) => updateManualFilter('groupBy', event.target.value as GroupField)}
                  >
                    <option value="reason">Failure reason</option>
                    <option value="status">Status</option>
                  </select>
                </label>
                <span className="interaction-counter">{manualInteractions} manual adjustments</span>
              </div>

              {groups.length > 0 && (
                <div className="group-summary" aria-label="Payment groups">
                  {groups.map((group) => (
                    <div className="group-chip" key={group.label}>
                      <span>{group.label}</span><strong>{group.count}</strong>
                    </div>
                  ))}
                </div>
              )}

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>PAYMENT</th>
                      <th>CUSTOMER</th>
                      <th>DATE &amp; TIME</th>
                      <th>STATUS</th>
                      <th>FAILURE REASON</th>
                      <th className="amount-cell">AMOUNT</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visiblePayments.map((payment) => (
                      <tr key={payment.id}>
                        <td><span className="payment-id">{payment.id}</span></td>
                        <td><span className="customer-cell"><span className="customer-avatar">{payment.customer.split(' ').map((part) => part[0]).join('')}</span>{payment.customer}</span></td>
                        <td><span className="date-cell">{payment.createdAt.slice(0, 10)}<small>{formatTime(payment.createdAt)}</small></span></td>
                        <td><StatusBadge status={payment.status} /></td>
                        <td><span className={payment.reason ? 'reason-cell' : 'muted-cell'}>{payment.reason ?? '—'}</span></td>
                        <td className="amount-cell">{formatCurrency(payment.amount)}</td>
                      </tr>
                    ))}
                    {visiblePayments.length === 0 && (
                      <tr><td className="empty-row" colSpan={6}>No payments match these filters.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="table-footer">
                <span>Showing <strong>{visiblePayments.length}</strong> of {demoPayments.length} synthetic attempts</span>
                <span className="data-note"><span /> Local demo data</span>
              </div>
            </div>

            <aside className="intent-panel" aria-label="IntentDesk workflow">
              <div className="intent-panel-head">
                <div className="intent-title">
                  <span className="sparkle-mark">✳</span>
                  <div><h2>IntentDesk</h2><p>Tell us what you need to do</p></div>
                </div>
                <span className="beta-badge">BETA</span>
              </div>

              <div className="intent-intro">
                <div className="assistant-avatar">✳</div>
                <p>Hi Alex. Describe your payment investigation and I’ll turn it into steps you can review.</p>
              </div>

              <form className="intent-form" onSubmit={handleSubmit}>
                <label htmlFor="intent-input">YOUR REQUEST</label>
                <textarea
                  id="intent-input"
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  placeholder="e.g. Show today's failed payments, grouped by reason..."
                  rows={4}
                />
                <div className="prompt-suggestion">
                  <button type="button" onClick={() => setPrompt(initialPrompt)}>Use example request</button>
                  <span>Read-only actions</span>
                </div>
                <button className="button button-primary run-button" type="submit">
                  Build workflow <span aria-hidden="true">→</span>
                </button>
              </form>

              {message && (
                <div className={`feedback-message ${messageKind}`} role="status">
                  <span>{messageKind === 'error' ? '!' : 'i'}</span>
                  <p>{message}</p>
                </div>
              )}

              {pendingPlan && (
                <div className="plan-card">
                  <div className="plan-heading"><strong>Proposed workflow</strong><span>REVIEW</span></div>
                  <ol>
                    {pendingPlan.actions.map((action, index) => (
                      <li key={`${action.type}-${index}`}>
                        <span className="step-number">{String(index + 1).padStart(2, '0')}</span>
                        <span>{describeAction(action)}</span>
                        <span className="step-check">✓</span>
                      </li>
                    ))}
                  </ol>
                  <div className="plan-actions">
                    <button className="button button-quiet" onClick={cancelPlan}>Cancel</button>
                    <button className="button button-primary" onClick={handleRunPlan}>Run workflow</button>
                  </div>
                </div>
              )}

              {reportReady && (
                <div className="report-card" id="reports">
                  <div className="report-heading"><span className="report-icon">▤</span><div><strong>Report preview ready</strong><small>{visiblePayments.length} matching records</small></div></div>
                  <p>Export a JSON snapshot of the verified synthetic results.</p>
                  <button className="button button-secondary export-button" onClick={confirmExport}>Confirm &amp; export report</button>
                </div>
              )}

              <div className="safety-note">
                <span className="lock-icon">◇</span>
                <p><strong>You stay in control.</strong> Review every step. Financial changes are blocked.</p>
              </div>
            </aside>
          </section>

          <section className="audit-panel" id="activity">
            <div className="audit-heading">
              <div><div className="heading-with-icon"><span className="section-icon audit-icon">◷</span><h2>Workflow activity</h2></div><p>Actions taken during this session.</p></div>
              <span className="audit-count">{auditEvents.length} EVENTS</span>
            </div>
            {auditEvents.length === 0 ? (
              <div className="audit-empty">Your workflow steps and outcomes will appear here after you run a request.</div>
            ) : (
              <ol className="audit-list">
                {auditEvents.map((event) => (
                  <li key={event.id}>
                    <span className={`audit-status ${event.outcome}`}>{event.outcome === 'success' ? '✓' : '!'}</span>
                    <div className="audit-copy"><strong>{event.label}</strong><small>{event.detail}</small></div>
                    <time>{formatTime(event.createdAt)}</time>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <footer className="page-footer">
            <span>IntentDesk <span className="footer-dot">·</span> WD-05 WebIntentOS prototype</span>
            <span><span className="data-note"><span /> Synthetic data only</span><span className="footer-divider">|</span> No payment provider connected</span>
          </footer>
        </div>
      </main>
    </div>
  )
}

function MetricCard({
  label,
  value,
  note,
  tone,
  icon,
}: {
  label: string
  value: string
  note: string
  tone: 'orange' | 'green' | 'blue'
  icon: string
}) {
  return (
    <article className="metric-card">
      <div className="metric-top"><span>{label}</span><span className={`metric-icon ${tone}`}>{icon}</span></div>
      <div className="metric-value">{value}</div>
      <div className="metric-note">{note}</div>
    </article>
  )
}

function StatusBadge({ status }: { status: PaymentStatus }) {
  return <span className={`status-badge ${status.toLowerCase()}`}><span />{status}</span>
}

function describeAction(action: WorkflowPlan['actions'][number]): string {
  switch (action.type) {
    case 'set-date':
      return `Use date ${action.value}`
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

export default App
