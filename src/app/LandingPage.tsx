import {
  ArrowRight,
  Check,
  ClockCounterClockwise,
  ShieldCheck,
  SquaresFour,
  WarningCircle,
} from '@phosphor-icons/react'
import ThemeToggle, { type Theme } from './ThemeToggle'

interface LandingPageProps {
  theme: Theme
  onThemeToggle: () => void
}

function LandingPage({ theme, onThemeToggle }: LandingPageProps) {
  return (
    <div className="landing-page">
      <a className="skip-link" href="#landing-main">Skip to content</a>

      <header className="marketing-header">
        <a className="brand marketing-brand" href="#home" aria-label="IntentDesk home">
          <span className="brand-mark"><SquaresFour size={22} weight="fill" /></span>
          <span className="brand-copy">
            <strong>IntentDesk</strong>
            <small>Payments operations</small>
          </span>
        </a>
        <nav className="marketing-nav" aria-label="Main navigation">
          <a href="#workflow">How it works</a>
          <a href="#safety">Safety</a>
          <a className="marketing-signin" href="#sign-in">Demo access</a>
          <ThemeToggle theme={theme} onToggle={onThemeToggle} />
          <a className="button button-primary marketing-cta" href="#sign-in" aria-label="Open the demo">
            <span className="marketing-cta-label-full">Open the demo</span>
            <span className="marketing-cta-label-compact" aria-hidden="true">Demo</span>
            <ArrowRight size={17} />
          </a>
        </nav>
      </header>

      <main className="landing-main" id="landing-main">
        <section className="landing-hero">
          <div className="hero-copy">
            <p className="eyebrow hero-eyebrow">
              <span className="environment-dot" />
              A clearer way to investigate
            </p>
            <h1 className="heading-1">
              Payment investigations, <em>without the busywork.</em>
            </h1>
            <p className="hero-description body-1">
              Describe the outcome you need. IntentDesk turns it into a plan you can
              review, runs it against demo payments, and shows what changed.
            </p>
            <div className="hero-actions">
              <a className="button button-primary hero-primary" href="#sign-in">
                Explore the demo workspace
                <ArrowRight size={18} />
              </a>
              <a className="hero-secondary" href="#workflow">
                See how it works
                <span aria-hidden="true">↓</span>
              </a>
            </div>
            <p className="hero-disclaimer">
              <ShieldCheck size={16} />
              Synthetic records only. No payment provider is connected.
            </p>
          </div>

          <div className="hero-visual">
            <div className="visual-caption">
              <span>Inside IntentDesk</span>
              <span className="visual-caption-dot" />
              <span>Demo workspace</span>
            </div>
            <div className="preview-window" aria-label="Preview of the payment investigation workspace">
              <div className="preview-topbar">
                <div className="preview-brand">
                  <span className="preview-brand-mark"><SquaresFour size={15} weight="fill" /></span>
                  <strong>IntentDesk</strong>
                </div>
                <span className="preview-chip">Synthetic data</span>
              </div>

              <div className="preview-body">
                <div className="preview-heading">
                  <div>
                    <span className="preview-overline">Today’s review</span>
                    <h2>Failed payments</h2>
                  </div>
                  <span className="preview-avatar" aria-hidden="true">AM</span>
                </div>

                <div className="preview-stats">
                  <div className="preview-stat preview-stat-alert">
                    <span><WarningCircle size={15} /> Needs review</span>
                    <strong>04</strong>
                    <small>of 12 attempts</small>
                  </div>
                  <div className="preview-stat">
                    <span>Success rate</span>
                    <strong>25%</strong>
                    <small>in this demo set</small>
                  </div>
                </div>

                <div className="preview-plan">
                  <div className="preview-plan-heading">
                    <span>Your request</span>
                    <span className="preview-verified"><Check size={13} /> Verified</span>
                  </div>
                  <p>Show today’s failed payments, grouped by reason.</p>
                  <div className="preview-plan-steps">
                    <span><i>1</i> Filter failed</span>
                    <span><i>2</i> Group by reason</span>
                    <span><i>3</i> Prepare report</span>
                  </div>
                </div>

                <div className="preview-audit">
                  <span><ClockCounterClockwise size={16} /> Audit trail</span>
                  <strong>4 matching records <Check size={15} /></strong>
                </div>
              </div>
            </div>
            <div className="hero-note">
              <span className="hero-note-mark"><Check size={16} weight="bold" /></span>
              Review every step before it runs
            </div>
          </div>
        </section>

        <section className="principle-strip" aria-label="IntentDesk principles">
          <p>Built around three useful habits</p>
          <div><span>01</span> Make the plan visible</div>
          <div><span>02</span> Check the result</div>
          <div><span>03</span> Keep an audit trail</div>
        </section>

        <section className="workflow-section" id="workflow">
          <div className="section-intro">
            <p className="eyebrow">From request to verified result</p>
            <h2 className="heading-2">A small workflow with clear checkpoints.</h2>
            <p className="body-2">
              No hidden actions. The workspace shows the request, the proposed
              steps, and the result in one place.
            </p>
          </div>
          <div className="workflow-cards">
            <article className="workflow-card">
              <span className="workflow-card-number">01</span>
              <div className="workflow-card-icon"><SquaresFour size={20} /></div>
              <h3 className="heading-3">Describe</h3>
              <p>Say which payments you need to review in everyday language.</p>
            </article>
            <article className="workflow-card">
              <span className="workflow-card-number">02</span>
              <div className="workflow-card-icon"><ShieldCheck size={20} /></div>
              <h3 className="heading-3">Review</h3>
              <p>Check the allowed actions before anything changes in the workspace.</p>
            </article>
            <article className="workflow-card">
              <span className="workflow-card-number">03</span>
              <div className="workflow-card-icon"><ClockCounterClockwise size={20} /></div>
              <h3 className="heading-3">Verify</h3>
              <p>See matching results and a record of what the workflow completed.</p>
            </article>
          </div>
        </section>

        <section className="safety-section" id="safety">
          <span className="safety-icon"><ShieldCheck size={24} /></span>
          <div>
            <p className="eyebrow">Designed to stay in bounds</p>
            <h2 className="heading-3">Read-only payment data. Explicit report approval.</h2>
            <p>
              This prototype uses fictional records, blocks refunds and other
              financial changes, and asks before exporting a report.
            </p>
          </div>
          <a className="safety-link" href="#sign-in">
            Try the demo
            <ArrowRight size={17} />
          </a>
        </section>
      </main>

      <footer className="marketing-footer">
        <a className="footer-brand" href="#home">IntentDesk</a>
        <span>WD-05 prototype · Fictional payment data</span>
        <a href="#sign-in">Enter demo workspace <ArrowRight size={15} /></a>
      </footer>
    </div>
  )
}

export default LandingPage
