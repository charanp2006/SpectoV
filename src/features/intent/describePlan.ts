import type { WorkflowAction, WorkspaceFilters, WorkflowPlan } from '../../types/domain'
import { describeDateRange, serializeDateRange } from '../payments/dateRange'

export function describeWorkflowAction(action: WorkflowAction): string {
  switch (action.type) {
    case 'set-date':
      return `Set date: ${describeDateRange(action.value)}`
    case 'set-status':
      return action.value === 'All'
        ? 'Include every payment status'
        : `Filter status: ${action.value}`
    case 'group-by':
      return action.value === 'reason'
        ? 'Group by failure reason'
        : 'Group by status'
    case 'set-search':
      return `Search for “${action.value}”`
    case 'prepare-report':
      return 'Prepare a report preview'
  }
}

export function describeCapability(action: WorkflowAction): string {
  switch (action.type) {
    case 'set-date':
    case 'set-status':
    case 'group-by':
      return 'payments.filter'
    case 'set-search':
      return 'payments.search'
    case 'prepare-report':
      return 'reports.prepare'
  }
}


export interface WorkspaceDelta {
  label: string
  from: string
  to: string
}

function describeStatus(status: WorkspaceFilters['status']): string {
  return status === 'All' ? 'All statuses' : status
}

function describeGroup(groupBy: WorkspaceFilters['groupBy']): string {
  return groupBy === 'reason' ? 'Failure reason' : 'Status'
}

function describeSearch(query: string): string {
  return query.trim() ? `“${query.trim()}”` : 'No search'
}

export function describeWorkspaceDelta(
  current: WorkspaceFilters,
  plan: WorkflowPlan,
): WorkspaceDelta[] {
  const next: WorkspaceFilters = {
    date: plan.intent.date,
    status: plan.intent.status,
    groupBy: plan.intent.groupBy,
    query: plan.intent.search ?? '',
  }
  const changes: WorkspaceDelta[] = []

  if (serializeDateRange(current.date) !== serializeDateRange(next.date)) {
    changes.push({
      label: 'Date',
      from: describeDateRange(current.date),
      to: describeDateRange(next.date),
    })
  }

  if (current.status !== next.status) {
    changes.push({
      label: 'Status',
      from: describeStatus(current.status),
      to: describeStatus(next.status),
    })
  }

  if (current.groupBy !== next.groupBy) {
    changes.push({
      label: 'Grouping',
      from: describeGroup(current.groupBy),
      to: describeGroup(next.groupBy),
    })
  }

  if (current.query.trim() !== next.query.trim()) {
    changes.push({
      label: 'Search',
      from: describeSearch(current.query),
      to: describeSearch(next.query),
    })
  }

  return changes
}
