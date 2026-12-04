import type {
  InvestigationIntent,
  WorkflowAction,
  WorkflowPlan,
} from '../../types/domain'

export function buildPlan(
  intent: InvestigationIntent,
  _today: string,
): WorkflowPlan {
  const actions: WorkflowAction[] = [
    { type: 'set-date', value: intent.date },
    { type: 'set-status', value: intent.status },
  ]

  if (intent.search) {
    actions.push({ type: 'set-search', value: intent.search })
  }

  actions.push({ type: 'group-by', value: intent.groupBy })

  if (intent.prepareReport) {
    actions.push({ type: 'prepare-report' })
  }

  return { intent, actions }
}
