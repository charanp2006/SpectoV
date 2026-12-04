import type { DateRange, WorkflowAction } from '../../types/domain'
import { isValidDateRange } from '../payments/dateRange'

export type PlanValidation =
  | { allowed: true; actions: WorkflowAction[] }
  | { allowed: false; message: string }

const allowedStatuses = new Set(['Failed', 'Succeeded', 'Pending', 'All'])
const requiredTypes = new Set(['set-date', 'set-status', 'group-by'])

export function validatePlan(plan: unknown): PlanValidation {
  if (!isRecord(plan) || !Array.isArray(plan.actions)) {
    return { allowed: false, message: 'The workflow plan is invalid.' }
  }

  const actions = plan.actions.filter(isWorkflowAction)
  if (actions.length !== plan.actions.length) {
    return {
      allowed: false,
      message: 'The plan contains an unsupported or malformed action.',
    }
  }

  const actionTypes = new Set(actions.map((action) => action.type))
  if (
    actions.length < 3 ||
    actions.length > 5 ||
    actionTypes.size !== actions.length ||
    [...requiredTypes].some((type) => !actionTypes.has(type as WorkflowAction['type']))
  ) {
    return {
      allowed: false,
      message: 'The plan is incomplete, duplicated, or contains too many actions.',
    }
  }

  for (const action of actions) {
    if (action.type === 'set-date' && !isDateRange(action.value)) {
      return { allowed: false, message: 'The requested date range is invalid.' }
    }
    if (action.type === 'set-status' && !allowedStatuses.has(action.value)) {
      return { allowed: false, message: 'That payment status is not allowed.' }
    }
    if (
      action.type === 'group-by' &&
      action.value !== 'reason' &&
      action.value !== 'status'
    ) {
      return { allowed: false, message: 'That grouping field is not allowed.' }
    }
    if (
      action.type === 'set-search' &&
      (action.value.trim().length === 0 || action.value.trim().length > 80)
    ) {
      return { allowed: false, message: 'The search term must be between 1 and 80 characters.' }
    }
  }

  return { allowed: true, actions }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function hasOnlyKeys(value: Record<string, unknown>, keys: string[]): boolean {
  const actual = Object.keys(value).sort()
  const expected = [...keys].sort()
  return actual.length === expected.length && actual.every((key, index) => key === expected[index])
}

function isDateRange(value: unknown): value is DateRange {
  if (!isRecord(value) || typeof value.kind !== 'string') return false

  switch (value.kind) {
    case 'day':
      return hasOnlyKeys(value, ['kind', 'value']) && typeof value.value === 'string'
    case 'last':
      return hasOnlyKeys(value, ['kind', 'days']) && typeof value.days === 'number'
    case 'range':
      return (
        hasOnlyKeys(value, ['kind', 'from', 'to']) &&
        typeof value.from === 'string' &&
        typeof value.to === 'string'
      )
    case 'all':
      return hasOnlyKeys(value, ['kind'])
    default:
      return false
  }
}

function isWorkflowAction(value: unknown): value is WorkflowAction {
  if (!isRecord(value) || typeof value.type !== 'string') return false

  switch (value.type) {
    case 'set-date':
      return hasOnlyKeys(value, ['type', 'value']) && isDateRange(value.value) && isValidDateRange(value.value)
    case 'set-status':
      return (
        hasOnlyKeys(value, ['type', 'value']) &&
        typeof value.value === 'string' &&
        allowedStatuses.has(value.value)
      )
    case 'group-by':
      return (
        hasOnlyKeys(value, ['type', 'value']) &&
        (value.value === 'reason' || value.value === 'status')
      )
    case 'set-search':
      return hasOnlyKeys(value, ['type', 'value']) && typeof value.value === 'string'
    case 'prepare-report':
      return hasOnlyKeys(value, ['type'])
    default:
      return false
  }
}
