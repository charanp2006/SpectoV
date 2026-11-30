import type {
  InvestigationIntent,
  WorkflowAction,
  WorkflowPlan,
} from '../../types/domain'

export function buildPlan(
  intent: InvestigationIntent,
  today: string,
): WorkflowPlan {
  const date = intent.date === 'today' ? today : intent.date
  const actions: WorkflowAction[] = [
    { type: 'set-date', value: date },
    { type: 'set-status', value: intent.status },
    { type: 'group-by', value: intent.groupBy },
  ]

  if (intent.prepareReport) {
    actions.push({ type: 'prepare-report' })
  }

  return { intent, actions }
}
