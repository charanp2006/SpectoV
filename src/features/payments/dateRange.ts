import type { DateRange } from '../../types/domain'

export function toIsoDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

export function localDateOffset(daysAgo: number, reference: Date = new Date()): string {
  const date = new Date(reference)
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() - daysAgo)

  return toIsoDate(date)
}

export function getTodayDate(reference: Date = new Date()): string {
  return localDateOffset(0, reference)
}

export function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false

  const parsed = new Date(`${value}T00:00:00`)
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.getFullYear() === Number(value.slice(0, 4)) &&
    parsed.getMonth() + 1 === Number(value.slice(5, 7)) &&
    parsed.getDate() === Number(value.slice(8, 10))
  )
}

export function isValidDateRange(range: DateRange): boolean {
  if (range.kind === 'day') return isValidDate(range.value)
  if (range.kind === 'last') return Number.isInteger(range.days) && range.days > 0 && range.days <= 365
  if (range.kind === 'range') {
    return (
      isValidDate(range.from) &&
      isValidDate(range.to) &&
      range.from <= range.to
    )
  }

  return true
}

export function matchesDateRange(
  createdAt: string,
  range: DateRange,
  today: string,
): boolean {
  const date = createdAt.slice(0, 10)
  if (range.kind === 'all') return true
  if (range.kind === 'day') return date === range.value
  if (range.kind === 'range') return date >= range.from && date <= range.to

  const [year, month, day] = today.split('-').map(Number)
  const start = new Date(year, month - 1, day)
  start.setDate(start.getDate() - (range.days - 1))

  return date >= toIsoDate(start) && date <= today
}

export function serializeDateRange(range: DateRange): string {
  if (range.kind === 'all') return 'all'
  if (range.kind === 'day') return range.value
  if (range.kind === 'last') return `last-${range.days}`

  return `${range.from}..${range.to}`
}

export function parseDateRange(value: string, today: string): DateRange {
  if (value === 'all') return { kind: 'all' }

  const last = /^last-(\d{1,3})$/.exec(value)
  if (last) {
    const days = Number(last[1])
    if (Number.isInteger(days) && days > 0 && days <= 365) {
      return { kind: 'last', days }
    }
  }

  const range = /^(\d{4}-\d{2}-\d{2})\.\.(\d{4}-\d{2}-\d{2})$/.exec(value)
  if (range && isValidDate(range[1]) && isValidDate(range[2]) && range[1] <= range[2]) {
    return { kind: 'range', from: range[1], to: range[2] }
  }

  if (isValidDate(value)) return { kind: 'day', value }

  return { kind: 'day', value: today }
}

export function describeDateRange(range: DateRange): string {
  if (range.kind === 'all') return 'All dates'
  if (range.kind === 'day') return formatIsoDate(range.value)
  if (range.kind === 'range') {
    return `${formatIsoDate(range.from)} to ${formatIsoDate(range.to)}`
  }

  return range.days === 1 ? 'Today' : `Last ${range.days} days`
}

export function formatIsoDate(value: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`))
}
