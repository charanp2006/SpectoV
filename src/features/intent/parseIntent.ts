import type {
  GroupField,
  InvestigationIntent,
} from '../../types/domain'

export type IntentParseResult =
  | { kind: 'success'; intent: InvestigationIntent }
  | { kind: 'clarification'; message: string }
  | { kind: 'denied'; message: string }

export function parseIntent(input: string): IntentParseResult {
  const normalized = input.trim().toLowerCase()

  if (!normalized) {
    return {
      kind: 'clarification',
      message: 'Describe the payment investigation you want to run.',
    }
  }

  if (/\b(refund|capture|charge|delete|mark as paid|change status)\b/.test(normalized)) {
    return {
      kind: 'denied',
      message:
        'IntentDesk is read-only for payment records. Financial changes are not available in this prototype.',
    }
  }

  if (!/\b(payment|payments|payment attempt|payment attempts)\b/.test(normalized)) {
    return {
      kind: 'clarification',
      message: 'I can investigate payment attempts. Try asking about failed payments.',
    }
  }

  if (!/\b(failed|failure|failures|declined)\b/.test(normalized)) {
    return {
      kind: 'clarification',
      message: 'For this demo, specify that you want to investigate failed payments.',
    }
  }

  let date: InvestigationIntent['date']
  if (/\btoday\b/.test(normalized)) {
    date = 'today'
  } else {
    const specificDate = normalized.match(/\b\d{4}-\d{2}-\d{2}\b/)?.[0]
    if (!specificDate || !isValidDate(specificDate)) {
      return {
        kind: 'clarification',
        message: 'Specify a date using “today” or YYYY-MM-DD.',
      }
    }
    date = specificDate
  }

  const groupMatch = normalized.match(
    /\bgroup(?:ed)?(?:\s+them)?\s+by\s+(reason|status)\b/,
  )
  const groupValue = groupMatch?.[1]
  const groupBy: GroupField | undefined =
    groupValue === 'reason' || groupValue === 'status' ? groupValue : undefined
  if (!groupBy) {
    return {
      kind: 'clarification',
      message: 'Should I group the failed payments by reason or by status?',
    }
  }

  return {
    kind: 'success',
    intent: {
      date,
      status: 'Failed',
      groupBy,
      prepareReport: /\b(report|export|download)\b/.test(normalized),
    },
  }
}

function isValidDate(value: string): boolean {
  const parsed = new Date(`${value}T00:00:00`)
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.getFullYear() === Number(value.slice(0, 4)) &&
    parsed.getMonth() + 1 === Number(value.slice(5, 7)) &&
    parsed.getDate() === Number(value.slice(8, 10))
  )
}
