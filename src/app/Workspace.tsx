import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import Lenis from 'lenis'
import {
  CalendarBlank,
  Plus,
  SealCheck,
  ShieldCheck,
  WarningCircle,
} from '@phosphor-icons/react'
import AuditTrail from './workspace/AuditTrail'
import IntentPanel, { type LastRunSummary } from './workspace/IntentPanel'
import LedgerStack3D from './workspace/LedgerStack3D'
import PaymentsPanel from './workspace/PaymentsPanel'
import TiltCard from './workspace/TiltCard'
import WorkspaceHeader from './workspace/WorkspaceHeader'
import { getWorkflowStages } from './workspace/workflowStage'
import { getDemoDataset, type DemoDataset } from '../data/payments'
import {
  buildWorkspacePath,
  defaultFilters,
  parseWorkspaceFilters,
  parseWorkspaceSection,
  type WorkspaceSection,
} from './routing'
import {
  clearAuditEvents,
  readAuditEvents,
  writeAuditEvents,
} from './storage'
import { type Theme } from './theme'
import { useCountUp } from './useCountUp'
import { buildPlan } from '../features/intent/buildPlan'
import { executePlan, makeAuditEvent } from '../features/intent/executePlan'
import { parseIntent } from '../features/intent/parseIntent'
import { validatePlan } from '../features/intent/validatePlan'
import {
  countByField,
  filterPayments,
  totalAmount,
  verifySelection,
} from '../features/payments/filterPayments'
import {
  buildReport,
  reportFileName,
  serializeReportCsv,
  serializeReportJson,
} from '../features/payments/buildReport'
import { describeDateRange, formatIsoDate } from '../features/payments/dateRange'
import { copyText, downloadTextFile } from '../lib/download'
import { formatCurrency } from '../lib/format'
import {
  clearRemoteAudit,
  executeWorkflowRemote,
  fetchRemoteAudit,
  fetchRemoteDataset,
  parseIntentRemote,
  previewReportRemote,
  pushRemoteAudit,
  type RemoteParseResponse,
} from '../lib/api'
import type {
  AuditEvent,
  ReportPayload,
  WorkflowPlan,
  WorkspaceFilters,
} from '../types/domain'

gsap.registerPlugin(useGSAP)

const initialPrompt =
  "Show today's failed payments, group them by reason, and prepare a report."

type BackendStatus = 'connecting' | 'online' | 'offline'

interface WorkspaceProps {
  theme: Theme
  onThemeToggle: () => void
  initialSection?: WorkspaceSection
}

function Workspace({ theme, onThemeToggle, initialSection }: WorkspaceProps) {
  const [dataset, setDataset] = useState<DemoDataset>(() => getDemoDataset())
  const [backendStatus, setBackendStatus] = useState<BackendStatus>('connecting')
  const today = dataset.today

  const [filters, setFilters] = useState<WorkspaceFilters>(() =>
    typeof window === 'undefined'
      ? defaultFilters(today)
      : parseWorkspaceFilters(window.location.pathname + window.location.search, today),
  )
  const [prompt, setPrompt] = useState('')
  const [pendingPlan, setPendingPlan] = useState<WorkflowPlan | null>(null)
  const [lastRequest, setLastRequest] = useState('')
  const [lastRun, setLastRun] = useState<LastRunSummary | null>(null)
  const [report, setReport] = useState<ReportPayload | null>(null)
  const [message, setMessage] = useState('')
  const [messageKind, setMessageKind] = useState<'info' | 'error' | 'success'>('info')
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>(() =>
    typeof window === 'undefined' ? [] : readAuditEvents(),
  )
  const [manualChanges, setManualChanges] = useState(0)
  const [activeSection, setActiveSection] = useState<WorkspaceSection>(() => {
    if (typeof window === 'undefined') return initialSection ?? 'payments'
    return parseWorkspaceSection(window.location.pathname + window.location.search) ?? initialSection ?? 'payments'
  })
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const shellRef = useRef<HTMLDivElement>(null)
  const lenisRef = useRef<Lenis | null>(null)
  const scrollGuardUntilRef = useRef(0)

  const visiblePayments = useMemo(
    () => filterPayments(dataset.payments, filters, today),
    [dataset.payments, filters, today],
  )
  const groups = useMemo(
    () => countByField(visiblePayments, filters.groupBy),
    [visiblePayments, filters.groupBy],
  )
  const verification = useMemo(
    () => verifySelection(dataset.payments, filters, visiblePayments, today),
    [dataset.payments, filters, visiblePayments, today],
  )
  const selectedPayment =
    visiblePayments.find((payment) => payment.id === selectedId) ?? null
  const todayFailures = dataset.payments.filter(
    (payment) =>
      payment.createdAt.slice(0, 10) === today && payment.status === 'Failed',
  ).length
  const todayTotal = dataset.payments.filter(
    (payment) => payment.createdAt.slice(0, 10) === today,
  ).length

  const visibleCount = useCountUp(visiblePayments.length)
  const visibleAmount = useCountUp(totalAmount(visiblePayments))
  const failedToday = useCountUp(todayFailures)
  const stages = getWorkflowStages(Boolean(pendingPlan), Boolean(lastRun))
  const checksPassed = verification.checks.filter((check) => check.passed).length
  const dateLabel = describeDateRange(filters.date)

  useEffect(() => {
    const path = buildWorkspacePath(filters, activeSection)
    const current = `${window.location.pathname}${window.location.search}`
    if (current !== path) {
      window.history.replaceState(null, '', path)
    }
  }, [filters, activeSection])

  useEffect(() => {
    writeAuditEvents(auditEvents)
  }, [auditEvents])

  useEffect(() => {
    let cancelled = false

    async function connectToBackend() {
      try {
        const remote = await fetchRemoteDataset()
        if (cancelled) return

        setDataset({
          payments: remote.payments,
          today: remote.today,
          generatedAt: remote.generatedAt,
        })
        setBackendStatus('online')

        const remoteAudit = await fetchRemoteAudit()
        if (!cancelled && remoteAudit.length > 0) {
          setAuditEvents(remoteAudit)
        }
      } catch {
        if (!cancelled) setBackendStatus('offline')
      }
    }

    void connectToBackend()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      wheelMultiplier: 0.92,
    })
    lenisRef.current = lenis

    let frame = 0
    function raf(time: number) {
      lenis.raf(time)
      frame = window.requestAnimationFrame(raf)
    }
    frame = window.requestAnimationFrame(raf)

    return () => {
      window.cancelAnimationFrame(frame)
      lenis.destroy()
      if (lenisRef.current === lenis) lenisRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!initialSection) return
    setActiveSection(initialSection)
    scrollGuardUntilRef.current = Date.now() + 1300
    if (initialSection !== 'activity') return

    const targetId = 'activity-panel'
    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(targetId)
      if (!target) return

      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { offset: -78, immediate: true })
        return
      }

      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY - 78,
        behavior: 'auto',
      })
    })

    return () => window.cancelAnimationFrame(frame)
  }, [initialSection])

  useEffect(() => {
    const paymentSection = document.getElementById('payments-panel')
    const activitySection = document.getElementById('activity-panel')
    if (!paymentSection || !activitySection || !('IntersectionObserver' in window)) {
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (Date.now() < scrollGuardUntilRef.current) return

        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((left, right) => right.intersectionRatio - left.intersectionRatio)[0]
        if (!visible) return

        setActiveSection(
          visible.target.id === 'activity-panel' ? 'activity' : 'payments',
        )
      },
      { rootMargin: '-18% 0px -58% 0px', threshold: [0.05, 0.25, 0.55] },
    )

    observer.observe(paymentSection)
    observer.observe(activitySection)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        focusRequest()
      }

      if (event.key === 'Escape' && pendingPlan) {
        event.preventDefault()
        cancelPlan()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [pendingPlan])

  useGSAP(
    () => {
      const media = gsap.matchMedia()
      media.add('(prefers-reduced-motion: no-preference)', () => {
        const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } })

        timeline
          .from('.desk-bar-inner', { y: -14, opacity: 0, duration: 0.5 })
          .from(
            '.case-hero-copy > *',
            { y: 22, opacity: 0, duration: 0.55, stagger: 0.06 },
            '-=0.28',
          )
          .from(
            '.case-hero-art',
            { opacity: 0, scale: 0.96, rotateY: -8, duration: 0.7 },
            '-=0.45',
          )
          .from(
            '.case-metric .tilt-card-inner',
            { y: 18, opacity: 0, duration: 0.5, stagger: 0.06 },
            '-=0.45',
          )
          .from(
            '.command-panel',
            { y: 34, opacity: 0, duration: 0.65 },
            '-=0.35',
          )
          .from(
            '.ledger-board',
            { y: 34, opacity: 0, duration: 0.65 },
            '-=0.45',
          )
          .from(
            '.log-sheet',
            { y: 24, opacity: 0, duration: 0.5 },
            '-=0.45',
          )
      })

      return () => media.revert()
    },
    { scope: shellRef },
  )

  function recordServer(event: AuditEvent) {
    setAuditEvents((events) => [event, ...events.filter((item) => item.id !== event.id)].slice(0, 60))
  }

  function record(event: AuditEvent) {
    setAuditEvents((events) => [event, ...events].slice(0, 60))
    void pushRemoteAudit(event)
      .then((saved) => {
        setBackendStatus('online')
        setAuditEvents((events) =>
          events.map((item) => (item.id === event.id ? saved : item)),
        )
      })
      .catch(() => setBackendStatus('offline'))
  }

  function recordMany(events: AuditEvent[]) {
    setAuditEvents((current) => [...[...events].reverse(), ...current].slice(0, 60))
  }

  function scrollToTarget(target: HTMLElement | null, offset: number) {
    if (!target) return

    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset, duration: 1 })
      return
    }

    target.scrollIntoView({
      block: 'start',
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
    })
  }

  function focusRequest() {
    const input = document.getElementById('intent-input')
    scrollToTarget(input, -150)
    input?.focus({ preventScroll: true })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPendingPlan(null)
    setReport(null)
    setLastRun(null)

    let remote: RemoteParseResponse | null = null
    try {
      remote = await parseIntentRemote(prompt, today)
      setBackendStatus('online')
    } catch {
      setBackendStatus('offline')
    }

    if (remote) {
      if (remote.kind === 'denied') {
        const detail = remote.message ?? 'This request is outside the workspace capabilities.'
        setMessage(detail)
        setMessageKind('error')
        if (remote.auditEvent) {
          recordServer(remote.auditEvent)
        } else {
          record(makeAuditEvent('Financial action denied', 'denied', detail, 'payments.write'))
        }
        return
      }

      if (remote.kind === 'clarification') {
        setMessage(remote.message ?? 'Add a status, date, customer, or payment ID.')
        setMessageKind('info')
        return
      }

      if (!remote.plan) {
        setMessage('The API did not return a reviewable plan.')
        setMessageKind('error')
        return
      }

      if (!remote.validation?.allowed) {
        const detail = remote.validation?.message ?? 'The API rejected the generated plan.'
        setMessage(detail)
        setMessageKind('error')
        record(makeAuditEvent('Workflow validation', 'denied', detail, 'workflow.validate'))
        return
      }

      setPendingPlan(remote.plan)
      setLastRequest(prompt)
      setMessage('Review the proposed steps before running this workflow.')
      setMessageKind('info')
      return
    }

    const parsed = parseIntent(prompt, today)

    if (parsed.kind === 'denied') {
      setMessage(parsed.message)
      setMessageKind('error')
      record(
        makeAuditEvent(
          'Financial action denied',
          'denied',
          parsed.message,
          'payments.write',
        ),
      )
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
      record(
        makeAuditEvent(
          'Workflow validation',
          'denied',
          validation.message,
          'workflow.validate',
        ),
      )
      return
    }

    setPendingPlan(plan)
    setLastRequest(prompt)
    setMessage('Review the proposed steps before running this workflow.')
    setMessageKind('info')
  }

  async function handleRun() {
    if (!pendingPlan) return

    let remote: Awaited<ReturnType<typeof executeWorkflowRemote>> | null = null
    try {
      remote = await executeWorkflowRemote(lastRequest, pendingPlan, today)
      setBackendStatus('online')
    } catch {
      setBackendStatus('offline')
    }

    if (remote) {
      if (remote.kind === 'denied') {
        setMessage(remote.message ?? 'The API denied this workflow.')
        setMessageKind('error')
        if (remote.auditEvent) recordServer(remote.auditEvent)
        setPendingPlan(null)
        return
      }

      if (remote.kind === 'failed') {
        setMessage(remote.message ?? 'The API could not verify this workflow.')
        setMessageKind('error')
        if (remote.auditEvent) recordServer(remote.auditEvent)
        setPendingPlan(null)
        return
      }

      if (!remote.execution) {
        setMessage('The API returned an incomplete workflow result.')
        setMessageKind('error')
        return
      }

      const execution = remote.execution
      setFilters(execution.filters)
      setManualChanges(0)
      setSelectedId(null)
      setPendingPlan(null)
      setLastRun({
        count: execution.payments.length,
        verification: execution.verification,
        reportPrepared: execution.reportPrepared,
      })
      setReport(
        execution.reportPrepared
          ? buildReport({
              payments: execution.payments,
              filters: execution.filters,
              verification: execution.verification,
              request: lastRequest,
            })
          : null,
      )
      recordMany(execution.auditEvents)
      setMessage(
        `API verified. ${execution.payments.length} matching payment${execution.payments.length === 1 ? '' : 's'} found; ${execution.verification.checks.filter((check) => check.passed).length} checks passed.`,
      )
      setMessageKind('success')
      return
    }

    const result = executePlan(pendingPlan, dataset.payments)

    if (result.kind === 'denied') {
      setMessage(result.message)
      setMessageKind('error')
      record(result.auditEvent)
      setPendingPlan(null)
      return
    }

    if (result.kind === 'failed') {
      setMessage(result.message)
      setMessageKind('error')
      record(result.auditEvent)
      setPendingPlan(null)
      return
    }

    const execution = result.execution
    setFilters(execution.filters)
    setManualChanges(0)
    setSelectedId(null)
    setPendingPlan(null)
    setLastRun({
      count: execution.payments.length,
      verification: execution.verification,
      reportPrepared: execution.reportPrepared,
    })
    setReport(
      execution.reportPrepared
        ? buildReport({
            payments: execution.payments,
            filters: execution.filters,
            verification: execution.verification,
            request: lastRequest,
          })
        : null,
    )
    recordMany(execution.auditEvents)
    setMessage(
      `Workflow verified locally. ${execution.payments.length} matching payment${execution.payments.length === 1 ? '' : 's'} found; ${execution.verification.checks.filter((check) => check.passed).length} checks passed.`,
    )
    setMessageKind('success')
  }

  function cancelPlan() {
    setPendingPlan(null)
    setMessage('Plan cancelled. The workspace was not changed.')
    setMessageKind('info')
    record(
      makeAuditEvent(
        'Workflow cancelled',
        'cancelled',
        'You cancelled before execution.',
        'workflow.run',
      ),
    )
  }

  function updateFilter<Key extends keyof WorkspaceFilters>(
    key: Key,
    value: WorkspaceFilters[Key],
  ) {
    setFilters((current) => ({ ...current, [key]: value }))
    setManualChanges((count) => count + 1)
    setReport(null)
    setLastRun(null)
    setSelectedId(null)
    setMessage('')
  }

  function handleReset() {
    setFilters(defaultFilters(today))
    setPendingPlan(null)
    setReport(null)
    setLastRun(null)
    setSelectedId(null)
    setManualChanges(0)
    setMessage('View reset to today’s payment ledger.')
    setMessageKind('info')
    record(
      makeAuditEvent(
        'Reset workspace view',
        'success',
        'Restored the default read-only view.',
        'workspace.reset',
      ),
    )
  }

  async function handlePrepareReport() {
    const request = lastRequest || prompt || 'Manual report from the verified workspace view.'

    try {
      const remote = await previewReportRemote(request, filters, today)
      setBackendStatus('online')
      setReport(remote.report)
      setMessage('API verified and prepared a report preview from the current view.')
      setMessageKind('success')
      recordServer(remote.auditEvent)
      return
    } catch {
      setBackendStatus('offline')
    }

    const payload = buildReport({
      payments: visiblePayments,
      filters,
      verification,
      request,
    })
    setReport(payload)
    setMessage('Report preview prepared locally from the current verified view.')
    setMessageKind('success')
    record(
      makeAuditEvent(
        'Prepare report preview',
        'success',
        `${payload.summary.count} synthetic records prepared for explicit export.`,
        'reports.prepare',
      ),
    )
  }

  function handleExport(format: 'json' | 'csv') {
    const payload =
      report ??
      buildReport({
        payments: visiblePayments,
        filters,
        verification,
        request: lastRequest || prompt || 'Manual report from the verified workspace view.',
      })

    try {
      downloadTextFile(
        reportFileName(payload, format),
        format === 'json' ? serializeReportJson(payload) : serializeReportCsv(payload),
        format === 'json' ? 'application/json' : 'text/csv;charset=utf-8',
      )
      setReport(payload)
      setMessage(`Synthetic report exported as ${format.toUpperCase()}.`)
      setMessageKind('success')
      record(
        makeAuditEvent(
          `Export report (${format.toUpperCase()})`,
          'success',
          `${payload.summary.count} records exported after confirmation.`,
          'reports.export',
        ),
      )
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'The export failed.'
      setMessage(detail)
      setMessageKind('error')
      record(makeAuditEvent('Export report', 'failed', detail, 'reports.export'))
    }
  }

  async function handleCopyPlan() {
    if (!pendingPlan) return
    try {
      await copyText(
        JSON.stringify({ request: lastRequest, actions: pendingPlan.actions }, null, 2),
      )
      setMessage('Plan copied as JSON.')
      setMessageKind('success')
    } catch {
      setMessage('The browser blocked clipboard access.')
      setMessageKind('error')
    }
  }

  async function handleCopyReport() {
    if (!report) return
    try {
      await copyText(serializeReportJson(report))
      setMessage('Report JSON copied.')
      setMessageKind('success')
    } catch {
      setMessage('The browser blocked clipboard access.')
      setMessageKind('error')
    }
  }

  function handleUseExample() {
    setPrompt(initialPrompt)
    setPendingPlan(null)
    setMessage('Example request added. Build the plan to review it.')
    setMessageKind('info')
    focusRequest()
  }

  function handleScenario(scenario: string) {
    setPrompt(scenario)
    setPendingPlan(null)
    setMessage('Sample request loaded. Build the plan to review it.')
    setMessageKind('info')
    focusRequest()
  }

  function handlePromptKeyDown(event: ReactKeyboardEvent<HTMLTextAreaElement>) {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault()
      event.currentTarget.form?.requestSubmit()
    }
  }

  function handleClearAudit() {
    setAuditEvents([])
    clearAuditEvents()
    setMessage('Workflow history cleared from this browser and the local API.')
    setMessageKind('info')
    void clearRemoteAudit()
      .then(() => setBackendStatus('online'))
      .catch(() => setBackendStatus('offline'))
  }

  function handleNavigate(section: WorkspaceSection) {
    scrollGuardUntilRef.current = Date.now() + 1300
    setActiveSection(section)
    scrollToSection(section)
  }

  function scrollToSection(section: WorkspaceSection) {
    const id = section === 'activity' ? 'activity-panel' : 'payments-panel'
    scrollToTarget(document.getElementById(id), -78)
  }

  return (
    <div className="app-shell desk-shell" ref={shellRef}>
      <a className="skip-link" href="#main-content">Skip to content</a>

      <WorkspaceHeader
        theme={theme}
        activeSection={activeSection}
        backendStatus={backendStatus}
        onThemeToggle={onThemeToggle}
        onNavigate={handleNavigate}
      />

      <main className="main-content desk-main" id="main-content">
        <div className="desk-content">
          <section className="case-hero" aria-labelledby="workspace-heading">
            <div className="case-hero-copy">
              <p className="eyebrow"><span aria-hidden="true" /> Daily review</p>
              <h1 className="display-2" id="workspace-heading">Payment investigations</h1>
              <p className="page-subtitle">
                Review failed attempts, verify the selection, and prepare a clear
                report without hunting through filters.
              </p>
              <div className="case-hero-meta">
                <span className="review-date">
                  <CalendarBlank size={16} />
                  {formatIsoDate(today)}
                </span>
                <span className="hero-mode">
                  <ShieldCheck size={16} />
                  Read-only workflow
                </span>
              </div>
            </div>

            <div className="case-hero-side">
              <div className="case-hero-art">
                <LedgerStack3D />
                <span className="case-art-label">
                  <SealCheck size={13} weight="bold" />
                  {checksPassed}/{verification.checks.length} checks
                </span>
              </div>
              <button className="button button-accent" onClick={focusRequest} type="button">
                <Plus size={17} />
                New request
              </button>
            </div>
          </section>

          <section className="case-metrics" aria-label="Payment summary">
            <TiltCard className="case-metric case-metric-alert">
              <span className="case-metric-top">
                <span>Failed today</span>
                <WarningCircle size={18} weight="fill" />
              </span>
              <strong className="case-metric-value">{failedToday}</strong>
              <span className="case-metric-note">
                Across {todayTotal} attempts in the demo ledger
              </span>
            </TiltCard>

            <TiltCard className="case-metric">
              <span className="case-metric-top">
                <span>Visible records</span>
                <span className="case-metric-index">02</span>
              </span>
              <strong className="case-metric-value">{visibleCount}</strong>
              <span className="case-metric-note">{filters.status} · {dateLabel}</span>
            </TiltCard>

            <TiltCard className="case-metric">
              <span className="case-metric-top">
                <span>Visible amount</span>
                <span className="case-metric-index">03</span>
              </span>
              <strong className="case-metric-value case-metric-money">
                {formatCurrency(visibleAmount)}
              </strong>
              <span className="case-metric-note">Synthetic INR</span>
            </TiltCard>

            <TiltCard className="case-metric case-metric-verified">
              <span className="case-metric-top">
                <span>Selection verified</span>
                <SealCheck size={18} weight="bold" />
              </span>
              <strong className="case-metric-value">
                {checksPassed}<small>/{verification.checks.length}</small>
              </strong>
              <span className="case-metric-note">
                False positives, omissions, and read-only integrity
              </span>
            </TiltCard>
          </section>

          <IntentPanel
            prompt={prompt}
            onPromptChange={setPrompt}
            onSubmit={handleSubmit}
            onKeyDown={handlePromptKeyDown}
            message={message}
            messageKind={messageKind}
            pendingPlan={pendingPlan}
            filters={filters}
            stages={stages}
            lastRun={lastRun}
            report={report}
            onRun={handleRun}
            onCancel={cancelPlan}
            onUseExample={handleUseExample}
            onScenario={handleScenario}
            onPrepareReport={handlePrepareReport}
            onExport={handleExport}
            onCopyPlan={handleCopyPlan}
            onCopyReport={handleCopyReport}
          />

          <PaymentsPanel
            filters={filters}
            today={today}
            payments={visiblePayments}
            allPayments={dataset.payments}
            groups={groups}
            verification={verification}
            selectedPayment={selectedPayment}
            manualChanges={manualChanges}
            onFilterChange={updateFilter}
            onDatePreset={(range) => updateFilter('date', range)}
            onSelect={setSelectedId}
            onReset={handleReset}
            onStartInvestigation={focusRequest}
          />

          <AuditTrail events={auditEvents} onClear={handleClearAudit} />

          <footer className="page-footer">
            <span>
              {backendStatus === 'online'
                ? `IntentDesk uses ${dataset.payments.length} synthetic records from the local verified API.`
                : `IntentDesk uses ${dataset.payments.length} synthetic records from its bundled fallback ledger.`}
            </span>
            <span>
              <ShieldCheck size={15} />
              {backendStatus === 'online'
                ? ' Read-only API · SQLite audit trail · no payment provider.'
                : ' Local-only fallback · no payment provider.'}
            </span>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default Workspace
