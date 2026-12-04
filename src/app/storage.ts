import type { AuditEvent } from '../types/domain'

const AUDIT_KEY = 'intentdesk.audit.v1'
const MAX_EVENTS = 60

export function readAuditEvents(): AuditEvent[] {
  try {
    const raw = window.localStorage.getItem(AUDIT_KEY)
    if (!raw) return []

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []

    return parsed.filter(isAuditEvent).slice(0, MAX_EVENTS)
  } catch {
    return []
  }
}

export function writeAuditEvents(events: AuditEvent[]): void {
  try {
    window.localStorage.setItem(AUDIT_KEY, JSON.stringify(events.slice(0, MAX_EVENTS)))
  } catch {
    // Storage can be unavailable in private or embedded contexts.
  }
}

export function clearAuditEvents(): void {
  try {
    window.localStorage.removeItem(AUDIT_KEY)
  } catch {
    // Storage can be unavailable in private or embedded contexts.
  }
}

function isAuditEvent(value: unknown): value is AuditEvent {
  if (typeof value !== 'object' || value === null) return false
  const event = value as Record<string, unknown>

  return (
    typeof event.id === 'string' &&
    typeof event.label === 'string' &&
    typeof event.detail === 'string' &&
    typeof event.capability === 'string' &&
    typeof event.createdAt === 'string' &&
    !Number.isNaN(new Date(event.createdAt).getTime()) &&
    (event.outcome === 'success' ||
      event.outcome === 'denied' ||
      event.outcome === 'cancelled' ||
      event.outcome === 'failed')
  )
}
