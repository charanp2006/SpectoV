import type { WorkflowAction } from '../../types/domain'
import { describeDateRange } from '../payments/dateRange'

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
