import { filterPayments } from '../payments/filterPayments'
import type {
  AuditEvent,
  GroupField,
  Payment,
  PaymentStatus,
  WorkflowPlan,
} from '../../types/domain'
import { validatePlan } from './validatePlan'

export interface WorkflowExecution {
  filters: {
    date: string
    status: PaymentStatus
    groupBy: GroupField
  }
  payments: Payment[]
  reportPrepared: boolean
  auditEvents: AuditEvent[]
}

export type WorkflowExecutionResult =
  | { kind: 'success'; execution: WorkflowExecution }
  | { kind: 'denied'; message: string; auditEvent: AuditEvent }

export function executePlan(
  plan: WorkflowPlan,
  payments: Payment[],
  now: Date = new Date(),
): WorkflowExecutionResult {
  const validation = validatePlan(plan)
  if (!validation.allowed) {
    return {
      kind: 'denied',
      message: validation.message,
      auditEvent: makeAuditEvent('Workflow validation', 'denied', validation.message, now),
    }
  }

  const dateAction = validation.actions.find((action) => action.type === 'set-date')
  const statusAction = validation.actions.find((action) => action.type === 'set-status')
  const groupAction = validation.actions.find((action) => action.type === 'group-by')

  if (
    dateAction?.type !== 'set-date' ||
    statusAction?.type !== 'set-status' ||
    groupAction?.type !== 'group-by'
  ) {
    const message = 'The workflow did not include all required investigation steps.'
    return {
      kind: 'denied',
      message,
      auditEvent: makeAuditEvent('Workflow validation', 'denied', message, now),
    }
  }

  const filters = {
    date: dateAction.value,
    status: statusAction.value,
    groupBy: groupAction.value,
  }
  const matchingPayments = filterPayments(payments, filters)
  const hasReportAction = validation.actions.some(
    (action) => action.type === 'prepare-report',
  )

  if (
    matchingPayments.some(
      (payment) =>
        payment.createdAt.slice(0, 10) !== filters.date ||
        payment.status !== filters.status,
    )
  ) {
    const message = 'The result did not match the requested filters.'
    return {
      kind: 'denied',
      message,
      auditEvent: makeAuditEvent('Result verification', 'failed', message, now),
    }
  }

  const actionLabels = [
    `Set date to ${filters.date}`,
    `Filter status: ${filters.status}`,
    `Group by ${filters.groupBy}`,
    ...(hasReportAction ? ['Prepare report preview'] : []),
    `Verify ${matchingPayments.length} matching payment${matchingPayments.length === 1 ? '' : 's'}`,
  ]

  return {
    kind: 'success',
    execution: {
      filters,
      payments: matchingPayments,
      reportPrepared: hasReportAction,
      auditEvents: actionLabels.map((label) =>
        makeAuditEvent(
          label,
          'success',
          'Completed using synthetic payment data.',
          now,
        ),
      ),
    },
  }
}

function makeAuditEvent(
  label: string,
  outcome: AuditEvent['outcome'],
  detail: string,
  now: Date,
): AuditEvent {
  return {
    id: `${now.getTime()}-${label}`,
    label,
    outcome,
    detail,
    createdAt: now.toISOString(),
  }
}
