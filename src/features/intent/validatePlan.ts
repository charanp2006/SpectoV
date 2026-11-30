import type { WorkflowAction } from '../../types/domain'

export type PlanValidation =
  | { allowed: true; actions: WorkflowAction[] }
  | { allowed: false; message: string }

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
  const required: WorkflowAction['type'][] = ['set-date', 'set-status', 'group-by']

  if (
    actions.length > 4 ||
    actionTypes.size !== actions.length ||
    required.some((type) => !actionTypes.has(type))
  ) {
    return {
      allowed: false,
      message: 'The plan is incomplete or contains too many actions.',
    }
  }

  for (const action of actions) {
    if (action.type === 'set-date' && !isValidDate(action.value)) {
      return { allowed: false, message: 'The requested date is invalid.' }
    }
    if (
      action.type === 'group-by' &&
      action.value !== 'reason' &&
      action.value !== 'status'
    ) {
      return { allowed: false, message: 'That grouping field is not allowed.' }
    }
    if (
      action.type === 'set-status' &&
      action.value !== 'Failed'
    ) {
      return { allowed: false, message: 'Only failed-payment investigations are allowed.' }
    }
  }

  return { allowed: true, actions }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isWorkflowAction(value: unknown): value is WorkflowAction {
  if (!isRecord(value) || typeof value.type !== 'string') return false

  switch (value.type) {
    case 'set-date':
      return typeof value.value === 'string'
    case 'set-status':
      return value.value === 'Failed'
    case 'group-by':
      return value.value === 'reason' || value.value === 'status'
    case 'prepare-report':
      return !('value' in value)
    default:
      return false
  }
}

function isValidDate(value: string): boolean {
  const parsed = new Date(`${value}T00:00:00`)
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.getFullYear() === Number(value.slice(0, 4)) &&
    parsed.getMonth() + 1 === Number(value.slice(5, 7)) &&
    parsed.getDate() === Number(value.slice(8, 10))
  )
}
