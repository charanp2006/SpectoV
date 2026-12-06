import { useState } from 'react'
import {
  Check,
  ClockCounterClockwise,
  Trash,
  WarningCircle,
  X,
} from '@phosphor-icons/react'
import { formatTimestamp } from '../../lib/format'
import type { AuditEvent } from '../../types/domain'

interface AuditTrailProps {
  events: AuditEvent[]
  onClear: () => void
}

function AuditTrail({ events, onClear }: AuditTrailProps) {
  const [confirming, setConfirming] = useState(false)

  return (
    <section className="log-sheet" id="activity-panel" aria-labelledby="activity-heading">
      <div className="log-head">
        <div className="log-title">
          <span className="log-icon"><ClockCounterClockwise size={19} /></span>
          <div>
            <p className="panel-kicker">Evidence log</p>
            <h2 className="display-3" id="activity-heading">Workflow history</h2>
            <p>Every planned action, verification, and outcome.</p>
          </div>
        </div>

        <div className="log-actions">
          <span className="audit-count" aria-live="polite">
            {events.length} event{events.length === 1 ? '' : 's'}
          </span>
          {events.length > 0 && (
            confirming ? (
              <span className="clear-confirm">
                Clear this history?
                <button
                  className="button button-quiet"
                  type="button"
                  onClick={() => {
                    onClear()
                    setConfirming(false)
                  }}
                >
                  <Check size={14} />
                  Clear
                </button>
                <button
                  className="button button-quiet"
                  type="button"
                  onClick={() => setConfirming(false)}
                >
                  <X size={14} />
                  Keep
                </button>
              </span>
            ) : (
              <button
                className="button button-quiet clear-button"
                type="button"
                onClick={() => setConfirming(true)}
              >
                <Trash size={14} />
                Clear history
              </button>
            )
          )}
        </div>
      </div>

      {events.length === 0 ? (
        <div className="log-empty">
          <span className="log-empty-icon"><ClockCounterClockwise size={19} /></span>
          <div>
            <strong>No workflow activity yet</strong>
            <p>Build a plan to see each step and its outcome recorded here.</p>
          </div>
        </div>
      ) : (
        <ol className="log-timeline">
          {events.map((event) => (
            <li key={event.id} className={`log-entry ${event.outcome}`}>
              <span className={`log-marker ${event.outcome}`} aria-hidden="true">
                {event.outcome === 'success'
                  ? <Check size={14} weight="bold" />
                  : event.outcome === 'cancelled'
                    ? <X size={14} weight="bold" />
                    : <WarningCircle size={14} weight="bold" />}
              </span>
              <div className="log-entry-body">
                <div className="log-entry-head">
                  <strong>{event.label}</strong>
                  <span className={`outcome-tag ${event.outcome}`}>{event.outcome}</span>
                  <time dateTime={event.createdAt}>{formatTimestamp(event.createdAt)}</time>
                </div>
                <p>{event.detail}</p>
                <code>{event.capability}</code>
              </div>
            </li>
          ))}
        </ol>
      )}

      <p className="log-note">
        History is stored in this browser and the local API session. It is capped at 60 events.
      </p>
    </section>
  )
}

export default AuditTrail
