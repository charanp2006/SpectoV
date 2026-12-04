export type StageState = 'complete' | 'current' | 'upcoming'

export interface StageStep {
  label: string
  state: StageState
}

export interface WorkflowStageView {
  steps: StageStep[]
  runComplete: boolean
}

export function getWorkflowStages(hasPlan: boolean, hasRun: boolean): WorkflowStageView {
  if (hasRun) {
    return {
      runComplete: true,
      steps: [
        { label: 'Describe', state: 'complete' },
        { label: 'Review', state: 'complete' },
        { label: 'Run', state: 'complete' },
      ],
    }
  }

  if (hasPlan) {
    return {
      runComplete: false,
      steps: [
        { label: 'Describe', state: 'complete' },
        { label: 'Review', state: 'current' },
        { label: 'Run', state: 'upcoming' },
      ],
    }
  }

  return {
    runComplete: false,
    steps: [
      { label: 'Describe', state: 'current' },
      { label: 'Review', state: 'upcoming' },
      { label: 'Run', state: 'upcoming' },
    ],
  }
}
