import type { GroupField, PaymentStatus, WorkspaceFilters } from '../types/domain'
import { parseDateRange, serializeDateRange } from '../features/payments/dateRange'

export type AppRoute = 'home' | 'sign-in' | 'workspace'
export type WorkspaceSection = 'payments' | 'activity'

export interface RouteState {
  route: AppRoute
  section?: WorkspaceSection
}

const statuses = new Set<PaymentStatus | 'All'>(['Failed', 'Succeeded', 'Pending', 'All'])

interface RouteInput {
  path: string
  search: string
}

function splitRouteInput(input: string): RouteInput {
  const trimmed = input.trim()

  if (trimmed.startsWith('#')) {
    const [path, search = ''] = trimmed.slice(1).split('?')
    return {
      path: path.replace(/^\/+|\/+$/g, ''),
      search,
    }
  }

  const url = new URL(trimmed, 'https://intentdesk.local')
  return {
    path: url.pathname.replace(/^\/+|\/+$/g, ''),
    search: url.search.replace(/^\?/, ''),
  }
}

export function parseRoute(input: string): RouteState | null {
  const { path, search } = splitRouteInput(input)

  switch (path) {
    case '':
    case 'home':
      return { route: 'home' }
    case 'access':
    case 'demo':
    case 'sign-in':
      return { route: 'sign-in' }
    case 'activity':
    case 'workspace/activity':
      return { route: 'workspace', section: 'activity' }
    case 'payments':
    case 'workspace': {
      const section = new URLSearchParams(search).get('section')
      return {
        route: 'workspace',
        section: section === 'activity' ? 'activity' : 'payments',
      }
    }
    default:
      return null
  }
}

export function parseWorkspaceSection(input: string): WorkspaceSection | undefined {
  const parsed = parseRoute(input)
  return parsed?.route === 'workspace' ? parsed.section : undefined
}

export function defaultFilters(today: string): WorkspaceFilters {
  return {
    date: { kind: 'day', value: today },
    status: 'All',
    groupBy: 'status',
    query: '',
  }
}

export function parseWorkspaceFilters(input: string, today: string): WorkspaceFilters {
  const defaults = defaultFilters(today)
  const { search } = splitRouteInput(input)
  const params = new URLSearchParams(search)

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

export function buildWorkspacePath(
  filters: WorkspaceFilters,
  section?: WorkspaceSection,
): string {
  const params = new URLSearchParams()
  params.set('d', serializeDateRange(filters.date))
  params.set('s', filters.status)
  params.set('g', filters.groupBy)
  if (filters.query.trim()) params.set('q', filters.query.trim())

  const path = section === 'activity' ? '/activity' : '/workspace'
  return `${path}?${params.toString()}`
}

export function canonicalPath(state: RouteState): string {
  if (state.route === 'home') return '/'
  if (state.route === 'sign-in') return '/access'
  return state.section === 'activity' ? '/activity' : '/workspace'
}

export function filtersEqual(left: WorkspaceFilters, right: WorkspaceFilters): boolean {
  return (
    serializeDateRange(left.date) === serializeDateRange(right.date) &&
    left.status === right.status &&
    left.groupBy === right.groupBy &&
    left.query.trim() === right.query.trim()
  )
}
