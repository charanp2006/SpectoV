import { describe, expect, it } from 'vitest'
import { getDemoDataset } from '../src/data/payments'
import { buildPlan } from '../src/features/intent/buildPlan'
import { describeWorkspaceDelta } from '../src/features/intent/describePlan'
import { executePlan } from '../src/features/intent/executePlan'
import { parseIntent } from '../src/features/intent/parseIntent'
import { validatePlan } from '../src/features/intent/validatePlan'
import { buildReport, serializeReportCsv, serializeReportJson } from '../src/features/payments/buildReport'
import { filterPayments, verifySelection } from '../src/features/payments/filterPayments'
import { getTodayDate, serializeDateRange } from '../src/features/payments/dateRange'
import {
  buildWorkspacePath,
  parseRoute,
  parseWorkspaceFilters,
  parseWorkspaceSection,
} from '../src/app/routing'
import { getWorkflowStages } from '../src/app/workspace/workflowStage'
import type { WorkspaceFilters } from '../src/types/domain'

const reference = new Date(2026, 2, 15, 12, 0, 0)
const dataset = getDemoDataset(reference)
const today = dataset.today

function parseSuccess(input: string, todayOverride = today) {
  const parsed = parseIntent(input, todayOverride)
  expect(parsed.kind).toBe('success')
  if (parsed.kind !== 'success') throw new Error(`Expected supported intent: ${input}`)
  return parsed.intent
}

describe('payment investigation intent', () => {
  it('creates a reviewable plan for a supported request', () => {
    const intent = parseSuccess(
      "Show today's failed payments, group them by reason, and prepare a report.",
    )
    const plan = buildPlan(intent, today)

    expect(plan.actions).toEqual([
      { type: 'set-date', value: { kind: 'day', value: today } },
      { type: 'set-status', value: 'Failed' },
      { type: 'group-by', value: 'reason' },
      { type: 'prepare-report' },
    ])
    expect(validatePlan(plan).allowed).toBe(true)
  })

  it('clarifies ambiguous requests and denies financial mutations', () => {
    expect(parseIntent('Investigate payments', today)).toMatchObject({
      kind: 'clarification',
    })
    expect(parseIntent('Show me the weather', today)).toMatchObject({
      kind: 'clarification',
    })
    expect(parseIntent("Refund today's failed payment", today)).toMatchObject({
      kind: 'denied',
    })
    expect(parseIntent('Delete the failed payment records', today)).toMatchObject({
      kind: 'denied',
    })
    expect(parseIntent("Show the refund reason for today's failed payments", today)).toMatchObject({
      kind: 'success',
    })
  })

  it('supports explicit date ranges, relative dates, and search', () => {
    const rangeIntent = parseSuccess(
      'Show failed payments from 2026-03-10 to 2026-03-12',
    )
    expect(rangeIntent.date).toEqual({
      kind: 'range',
      from: '2026-03-10',
      to: '2026-03-12',
    })

    const recentIntent = parseSuccess('Show failed payments for the last 7 days')
    expect(recentIntent.date).toEqual({ kind: 'last', days: 7 })

    const searchIntent = parseSuccess('Find payment PAY-8064')
    expect(searchIntent.date).toEqual({ kind: 'all' })
    expect(searchIntent.status).toBe('All')
    expect(searchIntent.search).toBe('PAY-8064')

    const scenarioIntent = parseSuccess(
      'Find PAY-8041 and show its status and failure reason.',
    )
    expect(scenarioIntent.status).toBe('All')
    expect(scenarioIntent.search).toBe('PAY-8041')
  })

  it('rejects invalid date ranges before building a plan', () => {
    expect(
      parseIntent('Show failed payments from 2026-03-12 to 2026-03-10', today),
    ).toMatchObject({ kind: 'clarification' })
    expect(parseIntent('Show failed payments on 2026-02-30', today)).toMatchObject({
      kind: 'clarification',
    })
  })

  it('executes only matching records and records independent verification', () => {
    const intent = parseSuccess(
      "Show today's failed payments, group them by reason, and prepare a report.",
    )
    const result = executePlan(buildPlan(intent, today), dataset.payments, reference)

    expect(result.kind).toBe('success')
    if (result.kind !== 'success') return

    expect(result.execution.payments.length).toBeGreaterThan(0)
    expect(
      result.execution.payments.every(
        (payment) =>
          payment.status === 'Failed' &&
          payment.createdAt.slice(0, 10) === today,
      ),
    ).toBe(true)
    expect(result.execution.reportPrepared).toBe(true)
    expect(result.execution.verification.checks).toHaveLength(5)
    expect(result.execution.verification.ok).toBe(true)
    expect(result.execution.auditEvents.at(-1)?.label).toContain('Verify')
  })

  it('detects omitted and extra rows independently', () => {
    const filters: WorkspaceFilters = {
      date: { kind: 'all' },
      status: 'Failed',
      groupBy: 'reason',
      query: '',
    }
    const selected = filterPayments(dataset.payments, filters, today)
    const omitted = selected.slice(1)
    const missingReport = verifySelection(dataset.payments, filters, omitted, today, reference)

    expect(missingReport.ok).toBe(false)
    expect(missingReport.checks.find((check) => check.label === 'No matching row was omitted')?.passed).toBe(false)

    const nonMatching = dataset.payments.find((payment) => payment.status !== 'Failed')
    if (!nonMatching) throw new Error('Expected a non-failed payment')
    const extraReport = verifySelection(
      dataset.payments,
      filters,
      [...selected, nonMatching],
      today,
      reference,
    )

    expect(extraReport.ok).toBe(false)
    expect(extraReport.checks.find((check) => check.label === 'Returned rows obey every filter')?.passed).toBe(false)
  })

  it('rejects duplicate, unknown, and incomplete workflow actions', () => {
    const intent = parseSuccess("Show today's failed payments, group them by reason.")
    const plan = buildPlan(intent, today)

    expect(
      validatePlan({
        ...plan,
        actions: [...plan.actions, { type: 'set-status', value: 'Failed' }],
      }),
    ).toMatchObject({ allowed: false })

    expect(
      validatePlan({
        ...plan,
        actions: [...plan.actions, { type: 'execute-arbitrary-code', value: 'not allowed' }],
      }),
    ).toMatchObject({ allowed: false })

    expect(
      validatePlan({
        ...plan,
        actions: plan.actions.filter((action) => action.type !== 'group-by'),
      }),
    ).toMatchObject({ allowed: false })

    expect(
      validatePlan({
        ...plan,
        actions: plan.actions.map((action) =>
          action.type === 'set-date'
            ? { type: 'set-date', value: { kind: 'day', value: '2026-02-30' } }
            : action,
        ),
      }),
    ).toMatchObject({ allowed: false })
  })

  it('builds escaped synthetic reports from verified rows', () => {
    const filters: WorkspaceFilters = {
      date: { kind: 'all' },
      status: 'All',
      groupBy: 'reason',
      query: '',
    }
    const payments = [
      { ...dataset.payments[0], customer: 'Mehta, Aarav' },
    ]
    const verification = verifySelection(payments, filters, payments, today, reference)
    const report = buildReport({
      payments,
      filters,
      verification,
      request: 'Report test',
      now: reference,
    })

    expect(report.synthetic).toBe(true)
    expect(report.summary.count).toBe(1)
    expect(serializeReportJson(report)).toContain('"synthetic": true')
    expect(serializeReportCsv(report)).toContain('"Mehta, Aarav"')
    expect(serializeReportCsv(report).startsWith('\uFEFFPayment ID')).toBe(true)
  })
})

describe('workspace routing and workflow stages', () => {
  it('describes the exact workspace change before a plan runs', () => {
    const plan = buildPlan(
      parseSuccess("Show today's failed payments, group them by reason, and prepare a report."),
      today,
    )
    const delta = describeWorkspaceDelta(
      {
        date: { kind: 'all' },
        status: 'All',
        groupBy: 'status',
        query: '',
      },
      plan,
    )

    expect(delta.map((item) => item.label)).toEqual(['Date', 'Status', 'Grouping'])
    expect(delta.find((item) => item.label === 'Grouping')?.to).toBe('Failure reason')
  })

  it('round-trips filters and the activity section through clean paths', () => {
    const filters: WorkspaceFilters = {
      date: { kind: 'range', from: '2026-03-10', to: '2026-03-12' },
      status: 'All',
      groupBy: 'status',
      query: 'risk',
    }
    const path = buildWorkspacePath(filters, 'activity')

    expect(path).toContain('/activity?')
    expect(parseWorkspaceSection(path)).toBe('activity')
    expect(parseWorkspaceFilters(path, today)).toEqual(filters)
    expect(parseRoute(path)).toEqual({ route: 'workspace', section: 'activity' })
    expect(parseRoute('/activity')).toEqual({ route: 'workspace', section: 'activity' })
    expect(parseRoute('/workspace')).toEqual({ route: 'workspace', section: 'payments' })
    expect(parseRoute('/workspace/activity')).toEqual({ route: 'workspace', section: 'activity' })
    expect(parseRoute('/access')).toEqual({ route: 'sign-in' })
    expect(parseRoute('/')).toEqual({ route: 'home' })
  })

  it('still accepts legacy hash links during migration', () => {
    expect(parseRoute('#activity')).toEqual({ route: 'workspace', section: 'activity' })
    expect(parseRoute('#payments')).toEqual({ route: 'workspace', section: 'payments' })
    expect(parseRoute('#workspace?section=activity')).toEqual({
      route: 'workspace',
      section: 'activity',
    })
  })

  it('serializes every supported date range', () => {
    expect(serializeDateRange({ kind: 'all' })).toBe('all')
    expect(serializeDateRange({ kind: 'day', value: today })).toBe(today)
    expect(serializeDateRange({ kind: 'last', days: 7 })).toBe('last-7')
    expect(
      serializeDateRange({ kind: 'range', from: '2026-03-10', to: '2026-03-12' }),
    ).toBe('2026-03-10..2026-03-12')
  })

  it('advances the visible workflow stage only after a plan or run', () => {
    expect(getWorkflowStages(false, false).steps.map((step) => step.state)).toEqual([
      'current',
      'upcoming',
      'upcoming',
    ])
    expect(getWorkflowStages(true, false).steps.map((step) => step.state)).toEqual([
      'complete',
      'current',
      'upcoming',
    ])
    expect(getWorkflowStages(true, true).runComplete).toBe(true)
    expect(getWorkflowStages(true, true).steps.map((step) => step.state)).toEqual([
      'complete',
      'complete',
      'complete',
    ])
  })

  it('derives a stable today value from an injected reference', () => {
    expect(getTodayDate(reference)).toBe(today)
    expect(today).toBe('2026-03-15')
  })
})
