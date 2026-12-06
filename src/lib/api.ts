import type {
  AuditEvent,
  GroupCount,
  InvestigationIntent,
  Payment,
  ReportPayload,
  VerificationReport,
  WorkflowPlan,
  WorkspaceFilters,
} from '../types/domain'

const SESSION_KEY = 'intentdesk.session.v1'
const API_BASE = (
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://127.0.0.1:8787'
).replace(/\/$/, '')

export interface RemoteDataset {
  source: 'sqlite'
  generatedAt: string
  today: string
  available: number
  count: number
  totalAmount: number
  filters: WorkspaceFilters
  groups: GroupCount[]
  verification: VerificationReport
  payments: Payment[]
}

export interface RemoteParseResponse {
  kind: 'success' | 'clarification' | 'denied'
  today: string
  message?: string
  intent?: InvestigationIntent
  plan?: WorkflowPlan
  validation?: {
    allowed: boolean
    message?: string
    actions?: WorkflowPlan['actions']
  }
  auditEvent?: AuditEvent
  engine?: string
  readOnly?: boolean
}

export interface RemoteExecution {
  filters: WorkspaceFilters
  payments: Payment[]
  groups: GroupCount[]
  totalAmount: number
  reportPrepared: boolean
  verification: VerificationReport
  auditEvents: AuditEvent[]
}

export interface RemoteExecuteResponse {
  kind: 'success' | 'denied' | 'failed'
  today: string
  message?: string
  auditEvent?: AuditEvent
  verification?: VerificationReport
  execution?: RemoteExecution
  readOnly?: boolean
}

export interface RemoteReportResponse {
  today: string
  matched: number
  report: ReportPayload
  auditEvent: AuditEvent
  readOnly?: boolean
}

export interface RemoteHealth {
  status: 'ok' | 'degraded'
  service: string
  readOnly: boolean
  database: {
    healthy: boolean
    driver: 'sqlite'
    paymentCount: number
    auditCount: number
  }
}

export function getSessionId(): string {
  try {
    const existing = window.localStorage.getItem(SESSION_KEY)
    if (existing && /^[A-Za-z0-9_-]{8,80}$/.test(existing)) return existing

    const created = `web-${crypto.randomUUID()}`
    window.localStorage.setItem(SESSION_KEY, created)
    return created
  } catch {
    return 'anonymous-web-session'
  }
}

export async function checkBackendHealth(): Promise<RemoteHealth> {
  return request<RemoteHealth>('/api/health', { timeoutMs: 2500 })
}

export async function fetchRemoteDataset(): Promise<RemoteDataset> {
  return request<RemoteDataset>('/api/payments?date=all&status=All&groupBy=reason')
}

export async function fetchRemoteAudit(): Promise<AuditEvent[]> {
  const response = await request<{ events: AuditEvent[] }>('/api/audit?limit=60')
  return response.events
}

export async function pushRemoteAudit(event: AuditEvent): Promise<AuditEvent> {
  const response = await request<{ event: AuditEvent }>('/api/audit', {
    method: 'POST',
    body: JSON.stringify({
      label: event.label,
      outcome: event.outcome,
      detail: event.detail,
      capability: event.capability,
    }),
  })

  return response.event
}

export async function clearRemoteAudit(): Promise<number> {
  const response = await request<{ deleted: number }>('/api/audit', { method: 'DELETE' })
  return response.deleted
}

export async function parseIntentRemote(
  requestText: string,
  today: string,
): Promise<RemoteParseResponse> {
  return request<RemoteParseResponse>('/api/intent/parse', {
    method: 'POST',
    body: JSON.stringify({ request: requestText, today }),
  })
}

export async function executeWorkflowRemote(
  requestText: string,
  plan: WorkflowPlan,
  today: string,
): Promise<RemoteExecuteResponse> {
  return request<RemoteExecuteResponse>('/api/workflows/execute', {
    method: 'POST',
    body: JSON.stringify({ request: requestText, plan, today }),
  })
}

export async function previewReportRemote(
  requestText: string,
  filters: WorkspaceFilters,
  today: string,
): Promise<RemoteReportResponse> {
  return request<RemoteReportResponse>('/api/reports/preview', {
    method: 'POST',
    body: JSON.stringify({
      request: requestText,
      date: filters.date,
      status: filters.status,
      groupBy: filters.groupBy,
      query: filters.query,
      today,
    }),
  })
}

interface RequestOptions extends RequestInit {
  timeoutMs?: number
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const controller = new AbortController()
  const timeout = window.setTimeout(
    () => controller.abort(),
    options.timeoutMs ?? 5000,
  )

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'X-Session-Id': getSessionId(),
        ...options.headers,
      },
    })

    const payload: unknown = await response.json().catch(() => null)

    if (!response.ok) {
      const message =
        isRecord(payload) && isRecord(payload.error) && typeof payload.error.message === 'string'
          ? payload.error.message
          : `API request failed with HTTP ${response.status}.`

      throw new ApiRequestError(message, response.status, payload)
    }

    return payload as T
  } finally {
    window.clearTimeout(timeout)
  }
}

export class ApiRequestError extends Error {
  readonly status: number
  readonly payload: unknown

  constructor(message: string, status: number, payload: unknown) {
    super(message)
    this.name = 'ApiRequestError'
    this.status = status
    this.payload = payload
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}
