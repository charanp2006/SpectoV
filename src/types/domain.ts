export type PaymentStatus = 'Succeeded' | 'Failed' | 'Pending'

export type FailureReason =
  | 'Insufficient funds'
  | 'Do not honor'
  | 'Expired card'
  | 'Risk check'

export type GroupField = 'reason' | 'status'

export interface Payment {
  id: string
  customer: string
  createdAt: string
  amount: number
  currency: 'INR'
  status: PaymentStatus
  reason?: FailureReason
}

export interface InvestigationIntent {
  date: 'today' | string
  status: 'Failed'
  groupBy: GroupField
  prepareReport: boolean
}

export type WorkflowAction =
  | { type: 'set-date'; value: string }
  | { type: 'set-status'; value: 'Failed' }
  | { type: 'group-by'; value: GroupField }
  | { type: 'prepare-report' }

export interface WorkflowPlan {
  intent: InvestigationIntent
  actions: WorkflowAction[]
}

export interface AuditEvent {
  id: string
  label: string
  outcome: 'success' | 'denied' | 'cancelled' | 'failed'
  detail: string
  createdAt: string
}

export interface WorkspaceFilters {
  date: string | 'all'
  status: PaymentStatus | 'All'
  groupBy: GroupField
}
