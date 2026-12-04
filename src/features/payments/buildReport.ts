import type {
  GroupCount,
  Payment,
  ReportPayload,
  ReportRow,
  VerificationReport,
  WorkspaceFilters,
} from '../../types/domain'
import { countByField, totalAmount } from './filterPayments'
import { describeDateRange } from './dateRange'
import { formatCurrency, formatTime } from '../../lib/format'

interface BuildReportInput {
  payments: Payment[]
  filters: WorkspaceFilters
  verification: VerificationReport
  request: string
  now?: Date
}

export function buildReport({
  payments,
  filters,
  verification,
  request,
  now = new Date(),
}: BuildReportInput): ReportPayload {
  const groups: GroupCount[] = countByField(payments, filters.groupBy)

  return {
    generatedAt: now.toISOString(),
    generatedBy: 'Alex Morgan (demo analyst)',
    synthetic: true,
    request: request.trim() || 'Manual report from the verified workspace view.',
    filters: {
      date: describeDateRange(filters.date),
      status: filters.status,
      groupBy: filters.groupBy,
      query: filters.query,
    },
    verification,
    summary: {
      count: payments.length,
      totalAmount: totalAmount(payments),
      currency: 'INR',
    },
    groups,
    rows: payments.map(toReportRow),
  }
}

export function serializeReportJson(report: ReportPayload): string {
  return JSON.stringify(report, null, 2)
}

export function serializeReportCsv(report: ReportPayload): string {
  const header = [
    'Payment ID',
    'Date',
    'Time',
    'Customer',
    'Status',
    'Failure reason',
    'Method',
    'Amount',
    'Currency',
  ]
  const rows = report.rows.map((row) => [
    row.id,
    row.date,
    row.time,
    row.customer,
    row.status,
    row.reason,
    row.method,
    String(row.amount),
    row.currency,
  ])

  return `\uFEFF${[header, ...rows]
    .map((row) => row.map(escapeCsv).join(','))
    .join('\r\n')}\r\n`
}

export function reportFileName(report: ReportPayload, extension: 'json' | 'csv'): string {
  const stamp = report.generatedAt.slice(0, 19).replace(/[:T]/g, '-')
  return `intentdesk-synthetic-report-${stamp}.${extension}`
}

export function reportSummaryLine(report: ReportPayload): string {
  return `${report.summary.count} payment${report.summary.count === 1 ? '' : 's'} · ${formatCurrency(report.summary.totalAmount)}`
}

function toReportRow(payment: Payment): ReportRow {
  return {
    id: payment.id,
    date: payment.createdAt.slice(0, 10),
    time: formatTime(payment.createdAt),
    customer: payment.customer,
    status: payment.status,
    reason: payment.reason ?? '',
    method: payment.method,
    amount: payment.amount,
    currency: payment.currency,
  }
}

function escapeCsv(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replaceAll('"', '""')}"`
  }

  return value
}
