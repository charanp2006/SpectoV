import { describe, expect, it } from 'vitest'
import { getDemoPayments, getTodayDate } from '../src/data/payments'
import { buildPlan } from '../src/features/intent/buildPlan'
import { executePlan } from '../src/features/intent/executePlan'
import { parseIntent } from '../src/features/intent/parseIntent'
import { validatePlan } from '../src/features/intent/validatePlan'

describe('payment investigation intent', () => {
  it('creates a plan for a supported investigation request', () => {
    const parsed = parseIntent(
      "Show today's failed payments, group them by reason, and prepare a report.",
    )

    expect(parsed.kind).toBe('success')
    if (parsed.kind !== 'success') return

    const plan = buildPlan(parsed.intent, getTodayDate())
    expect(plan.actions).toEqual([
      { type: 'set-date', value: getTodayDate() },
      { type: 'set-status', value: 'Failed' },
      { type: 'group-by', value: 'reason' },
      { type: 'prepare-report' },
    ])
    expect(validatePlan(plan).allowed).toBe(true)
  })

  it('clarifies ambiguous requests and denies financial mutations', () => {
    expect(parseIntent('Investigate payments')).toMatchObject({
      kind: 'clarification',
    })
    expect(parseIntent("Refund today's failed payment")).toMatchObject({
      kind: 'denied',
    })
  })

  it('executes only matching records and produces auditable report steps', () => {
    const parsed = parseIntent(
      "Show today's failed payments, group them by reason, and prepare a report.",
    )
    if (parsed.kind !== 'success') throw new Error('Expected supported intent')

    const result = executePlan(
      buildPlan(parsed.intent, getTodayDate()),
      getDemoPayments(),
    )

    expect(result.kind).toBe('success')
    if (result.kind !== 'success') return
    expect(result.execution.payments.length).toBeGreaterThan(0)
    expect(
      result.execution.payments.every(
        (payment) =>
          payment.status === 'Failed' &&
          payment.createdAt.slice(0, 10) === getTodayDate(),
      ),
    ).toBe(true)
    expect(result.execution.reportPrepared).toBe(true)
    expect(result.execution.auditEvents.at(-1)?.label).toContain('Verify')
  })

  it('rejects duplicate workflow actions', () => {
    const parsed = parseIntent(
      "Show today's failed payments, group them by reason.",
    )
    if (parsed.kind !== 'success') throw new Error('Expected supported intent')

    const plan = buildPlan(parsed.intent, getTodayDate())
    plan.actions.push({ type: 'set-status', value: 'Failed' })

    expect(validatePlan(plan)).toMatchObject({ allowed: false })
  })

  it('rejects unknown runtime action types', () => {
    const parsed = parseIntent(
      "Show today's failed payments, group them by reason.",
    )
    if (parsed.kind !== 'success') throw new Error('Expected supported intent')

    const safePlan = buildPlan(parsed.intent, getTodayDate())
    const malformedPlan = {
      ...safePlan,
      actions: [
        ...safePlan.actions,
        { type: 'execute-arbitrary-code', value: 'not allowed' },
      ],
    }

    expect(validatePlan(malformedPlan)).toMatchObject({ allowed: false })
  })
})
