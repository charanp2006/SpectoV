import type {
  GroupCount,
  Payment,
  VerificationCheck,
  VerificationReport,
  WorkspaceFilters,
} from '../../types/domain'
import { getTodayDate, matchesDateRange } from './dateRange'

export function matchesPayment(
  payment: Payment,
  filters: WorkspaceFilters,
  today: string = getTodayDate(),
): boolean {
  const matchesDate = matchesDateRange(payment.createdAt, filters.date, today)
  const matchesStatus = filters.status === 'All' || payment.status === filters.status
  const query = filters.query.trim().toLowerCase()
  const matchesQuery =
    query.length === 0 ||
    payment.id.toLowerCase().includes(query) ||
    payment.customer.toLowerCase().includes(query) ||
    payment.method.toLowerCase().includes(query) ||
    (payment.reason?.toLowerCase().includes(query) ?? false)

  return matchesDate && matchesStatus && matchesQuery
}

export function filterPayments(
  payments: Payment[],
  filters: WorkspaceFilters,
  today: string = getTodayDate(),
): Payment[] {
  return payments.filter((payment) => matchesPayment(payment, filters, today))
}

export function countByField(
  payments: Payment[],
  field: WorkspaceFilters['groupBy'],
): GroupCount[] {
  const groups = new Map<string, number>()

  for (const payment of payments) {
    const label =
      field === 'reason'
        ? payment.reason ?? 'No failure reason'
        : payment.status
    groups.set(label, (groups.get(label) ?? 0) + 1)
  }

  return [...groups.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((left, right) => right.count - left.count || left.label.localeCompare(right.label))
}

export function totalAmount(payments: Payment[]): number {
  return payments.reduce((total, payment) => total + payment.amount, 0)
}

export function verifySelection(
  payments: Payment[],
  filters: WorkspaceFilters,
  selected: Payment[],
  today: string = getTodayDate(),
  now: Date = new Date(),
): VerificationReport {
  const selectedIds = new Set(selected.map((payment) => payment.id))
  const expected = payments.filter((payment) => matchesPayment(payment, filters, today))
  const expectedIds = new Set(expected.map((payment) => payment.id))
  const falsePositives = selected.filter(
    (payment) => !matchesPayment(payment, filters, today),
  )
  const falseNegatives = payments.filter(
    (payment) => matchesPayment(payment, filters, today) && !selectedIds.has(payment.id),
  )
  const duplicateIds = selected.length - selectedIds.size
  const groupTotal = countByField(selected, filters.groupBy).reduce(
    (sum, group) => sum + group.count,
    0,
  )

  const checks: VerificationCheck[] = [
    {
      label: 'Returned rows obey every filter',
      passed: falsePositives.length === 0,
      detail:
        falsePositives.length === 0
          ? 'No false positives in the selection.'
          : `${falsePositives.length} returned row${falsePositives.length === 1 ? '' : 's'} failed a filter.`,
    },
    {
      label: 'No matching row was omitted',
      passed: falseNegatives.length === 0,
      detail:
        falseNegatives.length === 0
          ? 'Every matching record is present.'
          : `${falseNegatives.length} matching record${falseNegatives.length === 1 ? '' : 's'} were left out.`,
    },
    {
      label: 'Selection count is complete',
      passed:
        selected.length === expectedIds.size &&
        selectedIds.size === expectedIds.size &&
        duplicateIds === 0,
      detail: `${selected.length} selected, ${expectedIds.size} expected, ${duplicateIds} duplicate ID${duplicateIds === 1 ? '' : 's'}.`,
    },
    {
      label: 'Group totals reconcile',
      passed: groupTotal === selected.length,
      detail: `Group counts total ${groupTotal} for ${selected.length} record${selected.length === 1 ? '' : 's'}.`,
    },
  ]

  return {
    ok: checks.every((check) => check.passed),
    matched: selected.length,
    expected: expected.length,
    checks,
    verifiedAt: now.toISOString(),
  }
}
