import { ArrowLeft, ArrowRight, ShieldCheck, SquaresFour } from '@phosphor-icons/react'
import ThemeToggle, { type Theme } from './ThemeToggle'

interface AccessPageProps {
  theme: Theme
  onThemeToggle: () => void
}

function AccessPage({ theme, onThemeToggle }: AccessPageProps) {
  return (
    <main className="access-page">
      <section className="access-story">
        <header className="access-header">
          <a className="brand marketing-brand" href="#home" aria-label="IntentDesk home">
            <span className="brand-mark"><SquaresFour size={22} weight="fill" /></span>
            <span className="brand-copy">
              <strong>IntentDesk</strong>
              <small>Payments operations</small>
            </span>
          </a>
          <ThemeToggle theme={theme} onToggle={onThemeToggle} />
        </header>
        <div className="access-story-copy">
          <p className="eyebrow">A thoughtful way to work</p>
          <h1 className="heading-1">Start with the question. Know what happens next.</h1>
          <p>
            Explore a payment investigation flow where every action is visible,
            checked, and recorded.
          </p>
          <div className="access-story-note">
            <ShieldCheck size={18} />
            <span>Demo records only. No live payment data.</span>
          </div>
        </div>
        <span className="access-story-index">IntentDesk · WD-05</span>
      </section>

      <section className="access-panel" aria-labelledby="access-heading">
        <a className="access-back" href="#home">
          <ArrowLeft size={17} />
          Back to overview
        </a>

        <div className="access-card">
          <p className="eyebrow">Demo access</p>
          <h2 className="heading-2" id="access-heading">Welcome to the workspace.</h2>
          <p className="access-description">
            Continue with the sample analyst profile to explore the full workflow.
          </p>

          <div className="demo-profile-card">
            <span className="demo-profile-avatar" aria-hidden="true">AM</span>
            <span>
              <strong>Alex Morgan</strong>
              <small>Support analyst · Sample profile</small>
            </span>
            <span className="demo-profile-status" aria-label="Available in demo" />
          </div>

          <a className="button button-primary access-submit" href="#workspace">
            Continue with demo access
            <ArrowRight size={18} />
          </a>

          <p className="access-disclaimer">
            <ShieldCheck size={17} />
            <span>
              Demo only. There is no authentication service connected, and no
              account or credentials are collected.
            </span>
          </p>

          <div className="access-divider"><span>What you can explore</span></div>
          <ul className="access-features">
            <li><span><ShieldCheck size={16} /></span>Review actions before they run</li>
            <li><span><SquaresFour size={16} /></span>Filter synthetic payment attempts</li>
            <li><span><ArrowRight size={16} /></span>Prepare and confirm a demo report</li>
          </ul>
        </div>

        <p className="access-footer">IntentDesk is a hackathon prototype, not a payment service.</p>
      </section>
    </main>
  )
}

export default AccessPage
