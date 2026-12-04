export type PaymentStatus = 'Succeeded' | 'Failed' | 'Pending'

export type FailureReason =
  | 'Insufficient funds'
  | 'Do not honor'
  | 'Expired card'
  | 'Risk check'
  | 'Authentication failed'
  | 'Limit exceeded'

export type PaymentMethod = 'Card' | 'UPI' | 'Netbanking'

export type GroupField = 'reason' | 'status'

export type DateRange =
  | { kind: 'day'; value: string }
  | { kind: 'last'; days: number }
  | { kind: 'range'; from: string; to: string }
  | { kind: 'all' }

export interface Payment {
  id: string
  customer: string
  createdAt: string
  amount: number
  currency: 'INR'
  method: PaymentMethod
  status: PaymentStatus
  reason?: FailureReason
}

export interface InvestigationIntent {
  date: DateRange
  status: PaymentStatus | 'All'
  groupBy: GroupField
  search: string | null
  prepareReport: boolean
  assumptions: string[]
}

export type WorkflowAction =
  | { type: 'set-date'; value: DateRange }
  | { type: 'set-status'; value: PaymentStatus | 'All' }
  | { type: 'group-by'; value: GroupField }
  | { type: 'set-search'; value: string }
  | { type: 'prepare-report' }

export interface WorkflowPlan {
  intent: InvestigationIntent
  actions: WorkflowAction[]
}

export type AuditOutcome = 'success' | 'denied' | 'cancelled' | 'failed'

export interface AuditEvent {
  id: string
  label: string
  outcome: AuditOutcome
  detail: string
  capability: string
  createdAt: string
}

export interface WorkspaceFilters {
  date: DateRange
  status: PaymentStatus | 'All'
  groupBy: GroupField
  query: string
}

export interface GroupCount {
  label: string
  count: number
}

export interface VerificationCheck {
  label: string
  passed: boolean
  detail: string
}

export interface VerificationReport {
  ok: boolean
  matched: number
  expected: number
  checks: VerificationCheck[]
  verifiedAt: string
}

export interface ReportRow {
  id: string
  date: string
  time: string
  customer: string
  status: PaymentStatus
  reason: string
  method: PaymentMethod
  amount: number
  currency: 'INR'
}

export interface ReportPayload {
  generatedAt: string
  generatedBy: string
  synthetic: true
  request: string
  filters: {
    date: string
    status: PaymentStatus | 'All'
    groupBy: GroupField
    query: string
  }
  verification: VerificationReport
  summary: {
    count: number
    totalAmount: number
    currency: 'INR'
  }
  groups: GroupCount[]
  rows: ReportRow[]
}
