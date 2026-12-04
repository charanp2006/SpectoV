import type { CSSProperties } from 'react'
import {
  CalendarBlank,
  CaretDown,
  Check,
  FunnelSimple,
  MagnifyingGlass,
  SealCheck,
  SquaresFour,
  WarningCircle,
  X,
} from '@phosphor-icons/react'
import { describeDateRange, formatIsoDate } from '../../features/payments/dateRange'
import { formatCurrency, formatTime, initials } from '../../lib/format'
import type {
  DateRange,
  GroupCount,
  Payment,
  PaymentStatus,
  VerificationReport,
  WorkspaceFilters,
} from '../../types/domain'

interface PaymentsPanelProps {
  filters: WorkspaceFilters
  today: string
  payments: Payment[]
  allPayments: Payment[]
  groups: GroupCount[]
  verification: VerificationReport
  selectedPayment: Payment | null
  manualChanges: number
  onFilterChange: <Key extends keyof WorkspaceFilters>(
    key: Key,
    value: WorkspaceFilters[Key],
  ) => void
  onDatePreset: (range: DateRange) => void
  onSelect: (paymentId: string | null) => void
  onReset: () => void
  onStartInvestigation: () => void
}

function PaymentsPanel({
  filters,
  today,
  payments,
  allPayments,
  groups,
  verification,
  selectedPayment,
  manualChanges,
  onFilterChange,
  onDatePreset,
  onSelect,
  onReset,
  onStartInvestigation,
}: PaymentsPanelProps) {
  const dateLabel = describeDateRange(filters.date)
  const checksPassed = verification.checks.filter((check) => check.passed).length
  const groupSummary = groups
    .map((group) => `${group.label}: ${group.count}`)
    .join(', ')

  return (
    <section className="ledger-board" id="payments-panel" aria-labelledby="payments-heading">
      <div className="ledger-head">
        <div className="ledger-head-copy">
          <p className="panel-kicker">Selection</p>
          <div className="ledger-title-row">
            <h2 className="display-3" id="payments-heading">The ledger</h2>
            <span className="result-count" aria-live="polite">{payments.length}</span>
          </div>
          <p className="ledger-subtitle">
            Filter, inspect, and verify the synthetic attempts in this queue.
          </p>
        </div>
        <button className="button button-secondary ledger-ask" onClick={onStartInvestigation} type="button">
          <MagnifyingGlass size={17} />
          Ask about this view
        </button>
      </div>

      <div className="ledger-toolbar">
        <div className="ledger-filter-grid">
          <label className="filter-field date-field">
            <span>Date</span>
            <span className="input-shell">
              <CalendarBlank size={15} />
              <input
                aria-label="Filter by date"
                type="date"
                value={filters.date.kind === 'day' ? filters.date.value : ''}
                onChange={(event) => {
                  if (event.target.value) {
                    onDatePreset({ kind: 'day', value: event.target.value })
                  }
                }}
              />
            </span>
            <span className="field-note">{dateLabel}</span>
          </label>

          <label className="filter-field">
            <span>Status</span>
            <span className="input-shell">
              <FunnelSimple size={15} />
              <select
                aria-label="Filter by status"
                value={filters.status}
                onChange={(event) =>
                  onFilterChange('status', event.target.value as PaymentStatus | 'All')
                }
              >
                <option>All</option>
                <option>Failed</option>
                <option>Succeeded</option>
                <option>Pending</option>
              </select>
            </span>
          </label>

          <label className="filter-field search-field">
            <span>Search</span>
            <span className="input-shell">
              <MagnifyingGlass size={15} />
              <input
                aria-label="Search payments"
                type="search"
                placeholder="ID, customer, method…"
                value={filters.query}
                onChange={(event) => onFilterChange('query', event.target.value)}
              />
            </span>
          </label>

          <label className="filter-field">
            <span>Group by</span>
            <span className="input-shell">
              <SquaresFour size={15} />
              <select
                aria-label="Group by"
                value={filters.groupBy}
                onChange={(event) =>
                  onFilterChange('groupBy', event.target.value as WorkspaceFilters['groupBy'])
                }
              >
                <option value="reason">Failure reason</option>
                <option value="status">Status</option>
              </select>
            </span>
          </label>
        </div>

        <div className="ledger-toolbar-side">
          <div className="date-presets" role="group" aria-label="Quick date filters">
            <button
              className={filters.date.kind === 'day' && filters.date.value === today ? 'active' : ''}
              type="button"
              aria-pressed={filters.date.kind === 'day' && filters.date.value === today}
              onClick={() => onDatePreset({ kind: 'day', value: today })}
            >
              Today
            </button>
            <button
              className={filters.date.kind === 'last' && filters.date.days === 7 ? 'active' : ''}
              type="button"
              aria-pressed={filters.date.kind === 'last' && filters.date.days === 7}
              onClick={() => onDatePreset({ kind: 'last', days: 7 })}
            >
              Last 7 days
            </button>
            <button
              className={filters.date.kind === 'all' ? 'active' : ''}
              type="button"
              aria-pressed={filters.date.kind === 'all'}
              onClick={() => onDatePreset({ kind: 'all' })}
            >
              All dates
            </button>
          </div>
          <span className="interaction-counter" aria-live="polite">
            {manualChanges} manual change{manualChanges === 1 ? '' : 's'}
          </span>
          <button className="button button-quiet reset-button" onClick={onReset} type="button">
            Reset view
          </button>
        </div>
      </div>

      <div className="ledger-insights">
        <div className="composition">
          <div className="composition-heading">
            <span>Composition by {filters.groupBy === 'reason' ? 'failure reason' : 'status'}</span>
            <span>{payments.length} records</span>
          </div>
          {groups.length > 0 ? (
            <>
              <div
                className="composition-bar"
                role="img"
                aria-label={`Composition: ${groupSummary}`}
              >
                {groups.map((group, index) => (
                  <span
                    className="composition-segment"
                    key={group.label}
                    style={{
                      flexGrow: group.count,
                      '--segment-index': index,
                    } as CSSProperties}
                  />
                ))}
              </div>
              <ul className="composition-legend">
                {groups.map((group, index) => (
                  <li key={group.label}>
                    <span
                      className="composition-dot"
                      style={{ '--segment-index': index } as CSSProperties}
                      aria-hidden="true"
                    />
                    <span>{group.label}</span>
                    <strong>{group.count}</strong>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="group-empty">No records to group for these filters.</p>
          )}
        </div>

        <div className="verification-ribbon">
          <details>
            <summary>
              <span className={`ribbon-stamp ${verification.ok ? 'verified' : 'failed'}`}>
                {verification.ok
                  ? <><SealCheck size={16} weight="bold" /> Checked</>
                  : <><WarningCircle size={16} weight="bold" /> Review</>}
              </span>
              <span className="ribbon-copy">
                <strong>
                  {verification.matched} of {verification.expected} matching records
                </strong>
                <small>
                  {checksPassed}/{verification.checks.length} checks passed
                  {' · '}
                  {verification.ok ? 'no false positives or omissions' : 'selection needs review'}
                </small>
              </span>
              <CaretDown size={15} className="verification-caret" />
            </summary>
            <ul className="verification-list">
              {verification.checks.map((check) => (
                <li key={check.label} className={check.passed ? 'passed' : 'failed'}>
                  {check.passed
                    ? <Check size={14} weight="bold" />
                    : <X size={14} weight="bold" />}
                  <span>
                    <strong>{check.label}</strong>
                    <small>{check.detail}</small>
                  </span>
                </li>
              ))}
            </ul>
          </details>
        </div>
      </div>

      <div className="table-wrap ledger-table-wrap">
        <table className="table ledger-table">
          <caption className="sr-only">
            Synthetic payment attempts filtered by {dateLabel}, status {filters.status}
            {filters.query ? `, search ${filters.query}` : ''}
          </caption>
          <thead>
            <tr>
              <th scope="col">Payment</th>
              <th scope="col">Customer</th>
              <th scope="col">Date and time</th>
              <th scope="col">Method</th>
              <th scope="col">Status</th>
              <th scope="col">Failure reason</th>
              <th className="amount-cell" scope="col">Amount</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((payment, index) => (
              <tr
                key={payment.id}
                className={selectedPayment?.id === payment.id ? 'selected' : undefined}
                style={{ '--row-index': index } as CSSProperties}
              >
                <td>
                  <button
                    className="payment-link"
                    type="button"
                    aria-expanded={selectedPayment?.id === payment.id}
                    onClick={() =>
                      onSelect(selectedPayment?.id === payment.id ? null : payment.id)
                    }
                  >
                    {payment.id}
                  </button>
                </td>
                <td>
                  <span className="customer-cell">
                    <span className="customer-avatar" aria-hidden="true">
                      {initials(payment.customer)}
                    </span>
                    {payment.customer}
                  </span>
                </td>
                <td>
                  <span className="date-cell">
                    {formatIsoDate(payment.createdAt.slice(0, 10))}
                    <small>{formatTime(payment.createdAt)}</small>
                  </span>
                </td>
                <td><span className="method-cell">{payment.method}</span></td>
                <td><StatusMark status={payment.status} /></td>
                <td className={payment.reason ? '' : 'muted-cell'}>
                  {payment.reason ?? 'Not applicable'}
                </td>
                <td className="amount-cell">{formatCurrency(payment.amount)}</td>
              </tr>
            ))}
            {payments.length === 0 && (
              <tr>
                <td className="empty-row" colSpan={7}>
                  <strong>No payments match this view.</strong>
                  <span>Try another date, status, or search term.</span>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {selectedPayment && (
        <div className="record-slip ledger-slip" aria-live="polite">
          <div className="record-slip-head">
            <div>
              <span className="panel-kicker">Selected record</span>
              <strong>{selectedPayment.id}</strong>
            </div>
            <button
              className="icon-button"
              type="button"
              aria-label="Close selected record"
              onClick={() => onSelect(null)}
            >
              <X size={16} />
            </button>
          </div>
          <dl className="record-facts">
            <div><dt>Customer</dt><dd>{selectedPayment.customer}</dd></div>
            <div><dt>Amount</dt><dd>{formatCurrency(selectedPayment.amount)}</dd></div>
            <div><dt>Method</dt><dd>{selectedPayment.method}</dd></div>
            <div><dt>Status</dt><dd>{selectedPayment.status}</dd></div>
            <div><dt>Reason</dt><dd>{selectedPayment.reason ?? 'Not applicable'}</dd></div>
            <div><dt>Time</dt><dd>{formatIsoDate(selectedPayment.createdAt.slice(0, 10))} · {formatTime(selectedPayment.createdAt)}</dd></div>
          </dl>
          <p className="record-match">
            Matched this view: {dateLabel} · {filters.status}
            {filters.query ? ` · “${filters.query}”` : ''}
          </p>
        </div>
      )}

      <div className="table-footer">
        <span>
          Showing <strong>{payments.length}</strong> of {allPayments.length} synthetic attempts
        </span>
        <span className="data-note"><span aria-hidden="true" /> No live payment data</span>
      </div>
    </section>
  )
}

function StatusMark({ status }: { status: PaymentStatus }) {
  return (
    <span className={`status-mark ${status.toLowerCase()}`}>
      <span aria-hidden="true" />
      {status}
    </span>
  )
}

export default PaymentsPanel
