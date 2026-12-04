import {
  countByField,
  filterPayments,
  totalAmount,
  verifySelection,
} from '../payments/filterPayments'
import { describeDateRange, getTodayDate } from '../payments/dateRange'
import type {
  AuditEvent,
  GroupCount,
  Payment,
  VerificationCheck,
  VerificationReport,
  WorkflowPlan,
  WorkspaceFilters,
} from '../../types/domain'
import { validatePlan } from './validatePlan'

export interface WorkflowExecution {
  filters: WorkspaceFilters
  payments: Payment[]
  groups: GroupCount[]
  totalAmount: number
  reportPrepared: boolean
  verification: VerificationReport
  auditEvents: AuditEvent[]
}

export type WorkflowExecutionResult =
  | { kind: 'success'; execution: WorkflowExecution }
  | { kind: 'denied'; message: string; auditEvent: AuditEvent }
  | { kind: 'failed'; message: string; auditEvent: AuditEvent; verification: VerificationReport }

export function executePlan(
  plan: WorkflowPlan | unknown,
  payments: Payment[],
  now: Date = new Date(),
): WorkflowExecutionResult {
  const validation = validatePlan(plan)
  if (!validation.allowed) {
    return {
      kind: 'denied',
      message: validation.message,
      auditEvent: makeAuditEvent(
        'Workflow validation',
        'denied',
        validation.message,
        'workflow.validate',
        now,
      ),
    }
  }

  const dateAction = validation.actions.find((action) => action.type === 'set-date')
  const statusAction = validation.actions.find((action) => action.type === 'set-status')
  const groupAction = validation.actions.find((action) => action.type === 'group-by')
  const searchAction = validation.actions.find((action) => action.type === 'set-search')
  const hasReportAction = validation.actions.some((action) => action.type === 'prepare-report')

  if (
    dateAction?.type !== 'set-date' ||
    statusAction?.type !== 'set-status' ||
    groupAction?.type !== 'group-by'
  ) {
    const message = 'The workflow did not include all required investigation steps.'
    return {
      kind: 'denied',
      message,
      auditEvent: makeAuditEvent('Workflow validation', 'denied', message, 'workflow.validate', now),
    }
  }

  const filters: WorkspaceFilters = {
    date: dateAction.value,
    status: statusAction.value,
    groupBy: groupAction.value,
    query: searchAction?.type === 'set-search' ? searchAction.value.trim() : '',
  }
  const today = getTodayDate(now)
  const snapshot = payments.map((payment) => ({
    id: payment.id,
    status: payment.status,
    amount: payment.amount,
    reason: payment.reason,
  }))
  const matchingPayments = filterPayments(payments, filters, today)
  const verification = verifySelection(payments, filters, matchingPayments, today, now)
  verification.checks.push(readOnlyCheck(payments, snapshot))
  verification.ok = verification.checks.every((check) => check.passed)

  const groups = countByField(matchingPayments, filters.groupBy)
  const actionEvents: AuditEvent[] = [
    makeAuditEvent(
      `Set date: ${describeDateRange(filters.date)}`,
      'success',
      'Applied a read-only date filter.',
      'payments.filter',
      now,
    ),
    makeAuditEvent(
      `Set status: ${filters.status}`,
      'success',
      'Applied a read-only status filter.',
      'payments.filter',
      now,
    ),
    ...(filters.query
      ? [
          makeAuditEvent(
            `Search: ${filters.query}`,
            'success',
            'Matched payment IDs, customers, methods, and failure reasons.',
            'payments.search',
            now,
          ),
        ]
      : []),
    makeAuditEvent(
      `Group by ${filters.groupBy}`,
      'success',
      `Produced ${groups.length} group${groups.length === 1 ? '' : 's'}.`,
      'payments.group',
      now,
    ),
    ...(hasReportAction
      ? [
          makeAuditEvent(
            'Prepare report preview',
            'success',
            'Prepared a synthetic report for explicit export confirmation.',
            'reports.prepare',
            now,
          ),
        ]
      : []),
  ]

  if (!verification.ok) {
    const message = 'Result verification failed. The workspace was not changed.'
    const auditEvent = makeAuditEvent(
      'Result verification',
      'failed',
      message,
      'payments.verify',
      now,
    )

    return {
      kind: 'failed',
      message,
      auditEvent,
      verification,
    }
  }

  const verificationEvent = makeAuditEvent(
    `Verify ${matchingPayments.length} matching payment${matchingPayments.length === 1 ? '' : 's'}`,
    'success',
    `${verification.checks.filter((check) => check.passed).length}/${verification.checks.length} checks passed. Read-only confirmed.`,
    'payments.verify',
    now,
  )

  return {
    kind: 'success',
    execution: {
      filters,
      payments: matchingPayments,
      groups,
      totalAmount: totalAmount(matchingPayments),
      reportPrepared: hasReportAction,
      verification,
      auditEvents: [...actionEvents, verificationEvent],
    },
  }
}

function readOnlyCheck(
  payments: Payment[],
  snapshot: Array<Pick<Payment, 'id' | 'status' | 'amount' | 'reason'>>,
): VerificationCheck {
  const current = new Map(payments.map((payment) => [payment.id, payment]))
  const unchanged = snapshot.every((before) => {
    const after = current.get(before.id)
    return (
      after !== undefined &&
      after.status === before.status &&
      after.amount === before.amount &&
      after.reason === before.reason
    )
  })

  return {
    label: 'Payment records were not mutated',
    passed: unchanged,
    detail: unchanged
      ? 'Statuses, amounts, and reasons match the pre-run snapshot.'
      : 'A payment record changed during a read-only workflow.',
  }
}

export function makeAuditEvent(
  label: string,
  outcome: AuditEvent['outcome'],
  detail: string,
  capability: string,
  now: Date = new Date(),
): AuditEvent {
  return {
    id: createId(),
    label,
    outcome,
    detail,
    capability,
    createdAt: now.toISOString(),
  }
}

function createId(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID()
  }

  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}
