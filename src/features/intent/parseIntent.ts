import type {
  DateRange,
  GroupField,
  InvestigationIntent,
  PaymentStatus,
} from '../../types/domain'
import {
  getTodayDate,
  isValidDate,
  localDateOffset,
} from '../payments/dateRange'

export type IntentParseResult =
  | { kind: 'success'; intent: InvestigationIntent }
  | { kind: 'clarification'; message: string }
  | { kind: 'denied'; message: string }

const mutationPatterns: Array<{ pattern: RegExp; label: string }> = [
  {
    pattern: /\b(?:issue|process|create|apply|make)\s+(?:a\s+|the\s+)?refund\b/,
    label: 'issuing a refund',
  },
  {
    pattern: /\brefund\s+(?:this|that|these|those|the|today'?s?|yesterday'?s?|a|an|my|all|payment|payments|it)\b/,
    label: 'refunding a payment',
  },
  {
    pattern: /\b(?:refund|credit)\s+(?:the\s+)?(?:payment|payments|customer|account)\b/,
    label: 'refunding a payment',
  },
  {
    pattern: /\b(?:capture|void)\s+(?:this|that|the|these|those|payment|payments)\b/,
    label: 'capturing or voiding a payment',
  },
  {
    pattern: /\b(?:delete|remove)\s+(?:this|that|the|these|those|payment|payments|record|records)\b/,
    label: 'deleting a payment record',
  },
  {
    pattern: /\bmark\s+(?:this|that|the|it|them|as)\b[\s\w]*\bpaid\b/,
    label: 'marking a payment as paid',
  },
  {
    pattern: /\b(?:change|update|edit|set)\s+(?:the\s+)?status\b/,
    label: 'changing a payment status',
  },
  {
    pattern: /\bretry\s+(?:this|that|the|these|those|payment|payments)\b/,
    label: 'retrying a payment',
  },
  {
    pattern: /\bcharge\s+(?:the\s+)?(?:card|customer|account|payment)\b/,
    label: 'charging a customer',
  },
  {
    pattern: /\bcancel\s+(?:the\s+)?payment\b/,
    label: 'cancelling a payment',
  },
]

const stopWords = new Set([
  'a', 'an', 'all', 'and', 'any', 'chargebacks', 'day', 'days', 'demo', 'every',
  'export', 'failed', 'for', 'from', 'group', 'grouped', 'investigate', 'it',
  'last', 'me', 'month', 'my', 'our', 'payment', 'payments', 'pending', 'please',
  'reason', 'refund', 'refunds', 'report', 'show', 'status', 'succeeded',
  'summary', 'that', 'the', 'these', 'this', 'those', 'to', 'today', "today's",
  'week', 'with', 'yesterday', "yesterday's",
])

export function parseIntent(
  input: string,
  today: string = getTodayDate(),
): IntentParseResult {
  const normalized = input.trim().toLowerCase()

  if (!normalized) {
    return {
      kind: 'clarification',
      message: 'Describe the payment investigation you want to run.',
    }
  }

  const mutation = mutationPatterns.find(({ pattern }) => pattern.test(normalized))
  if (mutation) {
    return {
      kind: 'denied',
      message: `IntentDesk is read-only. ${capitalize(mutation.label)} is outside this workspace’s capabilities.`,
    }
  }

  const hasPaymentDomain =
    /\b(payment|payments|payment attempt|payment attempts|transaction|transactions|chargeback|chargebacks|decline|declines)\b/.test(
      normalized,
    ) || /\bpay-\d{3,}\b/.test(normalized)
  if (!hasPaymentDomain) {
    return {
      kind: 'clarification',
      message: 'I investigate payment attempts. Ask about payments, declines, or a specific payment ID.',
    }
  }

  const hasFailureWord = /\b(failed|failure|failures|declined|declines|decline)\b/.test(
    normalized,
  )
  const hasSuccessWord = /\b(succeeded|successful|success|settled|completed)\b/.test(
    normalized,
  )
  const hasPendingWord = /\b(pending|processing|in flight|unsettled)\b/.test(normalized)
  const hasAllWord = /\b(all|every|any)\b/.test(normalized)
  const wantsReport = /\b(report|export|download|summary|csv|json|prepare)\b/.test(
    normalized,
  )
  const groupMatch = normalized.match(
    /\bgroup(?:ed|ing)?(?:\s+(?:them|these|the results|results))?\s+by\s+(reason|status)\b/,
  )
  const groupByValue = groupMatch?.[1] === 'status' ? 'status' : groupMatch?.[1]
  const explicitGroup: GroupField | undefined =
    groupByValue === 'reason' || groupByValue === 'status'
      ? groupByValue
      : undefined
  const search = extractSearch(normalized)

  if (
    !hasFailureWord &&
    !hasSuccessWord &&
    !hasPendingWord &&
    !hasAllWord &&
    !wantsReport &&
    !explicitGroup &&
    !search
  ) {
    return {
      kind: 'clarification',
      message:
        'Tell me what to find: a status, a date, a customer, a payment ID, or a report.',
    }
  }

  const assumptions: string[] = []
  const dateResult = extractDate(normalized, today)
  if ('message' in dateResult) {
    return { kind: 'clarification', message: dateResult.message }
  }
  const date = dateResult.assumed && search ? { kind: 'all' as const } : dateResult.date
  if (dateResult.assumed) {
    assumptions.push(
      search
        ? 'Searched all dates because no date was given.'
        : 'Used today because no date was given.',
    )
  }
  if (dateResult.note) assumptions.push(dateResult.note)

  let status: PaymentStatus | 'All'
  if (search) {
    status = 'All'
    assumptions.push('Included every status to find the matching record.')
  } else if (hasFailureWord) {
    status = 'Failed'
  } else if (hasSuccessWord) {
    status = 'Succeeded'
  } else if (hasPendingWord) {
    status = 'Pending'
  } else if (hasAllWord) {
    status = 'All'
  } else {
    status = 'Failed'
    assumptions.push('Defaulted to failed payments.')
  }

  const groupBy: GroupField = explicitGroup ?? (search ? 'status' : 'reason')

  return {
    kind: 'success',
    intent: {
      date,
      status,
      groupBy,
      search,
      prepareReport: wantsReport,
      assumptions,
    },
  }
}

interface DateExtraction {
  date: DateRange
  assumed?: boolean
  note?: string
}

function extractDate(
  normalized: string,
  today: string,
): DateExtraction | { message: string } {
  const rangeMatch = normalized.match(
    /\b(?:from|between)\s+(\d{4}-\d{2}-\d{2})\s+(?:to|and)\s+(\d{4}-\d{2}-\d{2})\b/,
  )
  if (rangeMatch) {
    const [, from, to] = rangeMatch
    if (!isValidDate(from) || !isValidDate(to) || from > to) {
      return { message: 'That date range is not valid. Use YYYY-MM-DD and put the earlier date first.' }
    }
    return { date: { kind: 'range', from, to } }
  }

  if (/\b(today|right now|so far today)\b/.test(normalized)) {
    return { date: { kind: 'day', value: today } }
  }

  if (/\byesterday\b/.test(normalized)) {
    return { date: { kind: 'day', value: localDateOffset(1, parseIsoDate(today)) } }
  }

  if (/\b(last|past|previous)\s+(7|seven)\s+days?\b|\b(past|last)\s+week\b/.test(normalized)) {
    return {
      date: { kind: 'last', days: 7 },
      note: /\b(past|last)\s+week\b/.test(normalized)
        ? 'Treated “last week” as the last 7 days.'
        : undefined,
    }
  }

  if (/\b(last|past|previous)\s+(30|thirty)\s+days?\b|\b(past|last)\s+month\b/.test(normalized)) {
    return {
      date: { kind: 'last', days: 30 },
      note: /\b(past|last)\s+month\b/.test(normalized)
        ? 'Treated “last month” as the last 30 days.'
        : undefined,
    }
  }

  if (/\b(all time|all dates|any date|everything|entire history)\b/.test(normalized)) {
    return { date: { kind: 'all' } }
  }

  const specificDate = normalized.match(/\b\d{4}-\d{2}-\d{2}\b/)?.[0]
  if (specificDate) {
    if (!isValidDate(specificDate)) {
      return { message: 'That date is not valid. Use YYYY-MM-DD.' }
    }
    return { date: { kind: 'day', value: specificDate } }
  }

  return {
    date: { kind: 'day', value: today },
    assumed: true,
  }
}

function extractSearch(normalized: string): string | null {
  const idMatch = normalized.match(/\bpay-\d{3,}\b/)
  if (idMatch) return idMatch[0].toUpperCase()

  const explicit = normalized.match(
    /\b(?:customer|client|named)\s+([a-z][a-z.'-]*(?:\s+[a-z][a-z.'-]*){0,2})/,
  )
  const inferred = normalized.match(
    /\bfor\s+([a-z][a-z.'-]*(?:\s+[a-z][a-z.'-]*){0,2})/,
  )

  for (const candidate of [explicit?.[1], inferred?.[1]]) {
    if (!candidate) continue

    const words = candidate
      .split(/\s+/)
      .filter((word) => word.length > 0 && !stopWords.has(word))
    if (words.length === 0) continue
    if (words.length === 1 && words[0].length < 3) continue

    return words.slice(0, 3).join(' ')
  }

  return null
}

function parseIsoDate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}
