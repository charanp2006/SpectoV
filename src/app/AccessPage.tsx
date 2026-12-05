import {
  ArrowLeft,
  ArrowRight,
  Check,
  ShieldCheck,
  X,
} from '@phosphor-icons/react'
import BrandMark from './BrandMark'
import ThemeToggle, { type Theme } from './ThemeToggle'

interface AccessPageProps {
  theme: Theme
  onThemeToggle: () => void
}

const scenarios = [
  'Today’s failed payments, grouped by reason',
  'Last 7 days of declines, with a report',
  'A specific payment ID, with every status',
]

function AccessPage({ theme, onThemeToggle }: AccessPageProps) {
  return (
    <main className="access-page">
      <section className="access-story">
        <header className="access-header">
          <a className="brand marketing-brand" href="/" aria-label="IntentDesk home">
            <span className="brand-mark"><BrandMark size={22} /></span>
            <span className="brand-copy">
              <strong>IntentDesk</strong>
              <small>Payment investigations</small>
            </span>
          </a>
          <ThemeToggle theme={theme} onToggle={onThemeToggle} />
        </header>

        <div className="access-story-copy">
          <p className="eyebrow">Demo access</p>
          <h1 className="display-1">Start with the question. Keep the receipt.</h1>
          <p>
            A payment investigation desk where the plan is visible, the selection
            is checked, and every action is recorded.
          </p>

          <div className="access-briefing">
            <div className="briefing-heading">
              <span>Sample requests</span>
              <span>Read-only</span>
            </div>
            <ol>
              {scenarios.map((scenario, index) => (
                <li key={scenario}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  {scenario}
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="access-story-footer">
          <span><ShieldCheck size={16} /> Synthetic records only</span>
          <span>Read-only workspace</span>
        </div>
      </section>

      <section className="access-panel" aria-labelledby="access-heading">
        <a className="access-back" href="/">
          <ArrowLeft size={16} />
          Back to overview
        </a>

        <div className="access-card">
          <div className="access-logo">
            <span className="access-logo-mark"><BrandMark size={30} /></span>
            <span>Intent → verified</span>
          </div>
          <p className="eyebrow">Sample profile</p>
          <h2 className="display-2" id="access-heading">Enter the payment desk.</h2>
          <p className="access-description">
            Continue as the demo analyst to explore the full request-to-audit
            workflow. No credentials are collected.
          </p>

          <div className="demo-profile-card">
            <span className="demo-profile-avatar" aria-hidden="true">AM</span>
            <span>
              <strong>Alex Morgan</strong>
              <small>Support analyst · Sample profile</small>
            </span>
            <span className="profile-status" aria-label="Demo profile active" />
          </div>

          <a className="button button-primary access-submit" href="/workspace">
            Continue with demo access
            <ArrowRight size={17} />
          </a>

          <p className="access-disclaimer">
            <ShieldCheck size={16} />
            <span>
              There is no authentication service. Audit history is stored in this
              browser only and can be cleared from the workspace.
            </span>
          </p>

          <div className="access-divider"><span>What you can do</span></div>
          <ul className="access-features">
            <li>
              <span><Check size={14} weight="bold" /></span>
              Review every proposed action before it runs
            </li>
            <li>
              <span><Check size={14} weight="bold" /></span>
              Filter, search, group, and verify synthetic payments
            </li>
            <li>
              <span><Check size={14} weight="bold" /></span>
              Prepare JSON or CSV reports and export on confirmation
            </li>
            <li>
              <span><X size={14} weight="bold" /></span>
              Refunds, captures, deletes, and status changes are blocked
            </li>
          </ul>
        </div>

        <p className="access-footer">
          IntentDesk is a read-only prototype, not a payment service.
        </p>
      </section>
    </main>
  )
}

export default AccessPage
