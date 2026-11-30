import type { Payment, WorkspaceFilters } from '../../types/domain'

export function filterPayments(
  payments: Payment[],
  filters: WorkspaceFilters,
): Payment[] {
  return payments.filter((payment) => {
    const matchesDate =
      filters.date === 'all' || payment.createdAt.slice(0, 10) === filters.date
    const matchesStatus =
      filters.status === 'All' || payment.status === filters.status

    return matchesDate && matchesStatus
  })
}

export function countByField(
  payments: Payment[],
  field: WorkspaceFilters['groupBy'],
): Array<{ label: string; count: number }> {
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
