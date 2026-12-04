import type { GroupField, PaymentStatus, WorkspaceFilters } from '../types/domain'
import { parseDateRange, serializeDateRange } from '../features/payments/dateRange'

export type AppRoute = 'home' | 'sign-in' | 'workspace'
export type WorkspaceSection = 'payments' | 'activity'

export interface RouteState {
  route: AppRoute
  section?: WorkspaceSection
}

const statuses = new Set<PaymentStatus | 'All'>(['Failed', 'Succeeded', 'Pending', 'All'])

export function parseRoute(hash: string): RouteState | null {
  const raw = hash.replace(/^#/, '').replace(/^\//, '')
  const [path] = raw.split('?')

  switch (path) {
    case '':
    case 'home':
      return { route: 'home' }
    case 'sign-in':
    case 'access':
      return { route: 'sign-in' }
    case 'workspace':
      return { route: 'workspace', section: parseWorkspaceSection(hash) }
    case 'payments':
      return { route: 'workspace', section: 'payments' }
    case 'activity':
      return { route: 'workspace', section: 'activity' }
    default:
      return null
  }
}

export function parseWorkspaceSection(hash: string): WorkspaceSection | undefined {
  const params = new URLSearchParams(hash.split('?')[1] ?? '')
  const section = params.get('section')
  if (section === 'activity') return 'activity'
  if (section === 'payments') return 'payments'

  return undefined
}

export function defaultFilters(today: string): WorkspaceFilters {
  return {
    date: { kind: 'day', value: today },
    status: 'All',
    groupBy: 'status',
    query: '',
  }
}

export function parseWorkspaceFilters(hash: string, today: string): WorkspaceFilters {
  const defaults = defaultFilters(today)
  const params = new URLSearchParams(hash.split('?')[1] ?? '')

  const dateValue = params.get('d')
  const statusValue = params.get('s')
  const groupValue = params.get('g')
  const queryValue = params.get('q')

  return {
    date: dateValue ? parseDateRange(dateValue, today) : defaults.date,
    status:
      statusValue && statuses.has(statusValue as PaymentStatus | 'All')
        ? (statusValue as PaymentStatus | 'All')
        : defaults.status,
    groupBy:
      groupValue === 'reason' || groupValue === 'status'
        ? (groupValue as GroupField)
        : defaults.groupBy,
    query: (queryValue ?? '').trim().slice(0, 80),
  }
}

export function buildWorkspaceHash(
  filters: WorkspaceFilters,
  section?: WorkspaceSection,
): string {
  const params = new URLSearchParams()
  params.set('d', serializeDateRange(filters.date))
  params.set('s', filters.status)
  params.set('g', filters.groupBy)
  if (filters.query.trim()) params.set('q', filters.query.trim())
  if (section === 'activity') params.set('section', 'activity')

  return `#workspace?${params.toString()}`
}

export function filtersEqual(left: WorkspaceFilters, right: WorkspaceFilters): boolean {
  return (
    serializeDateRange(left.date) === serializeDateRange(right.date) &&
    left.status === right.status &&
    left.groupBy === right.groupBy &&
    left.query.trim() === right.query.trim()
  )
}
