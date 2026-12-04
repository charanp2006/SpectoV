import { useRef, type PointerEvent } from 'react'
import {
  ArrowRight,
  Check,
  ClockCounterClockwise,
  ShieldCheck,
  X,
} from '@phosphor-icons/react'
import BrandMark from './BrandMark'
import ThemeToggle, { type Theme } from './ThemeToggle'

interface LandingPageProps {
  theme: Theme
  onThemeToggle: () => void
}

const allowed = [
  'Read payment attempts and their failure reasons',
  'Filter, search, and group the synthetic ledger',
  'Prepare a report and export it after confirmation',
  'Record every action and outcome in the audit trail',
]

const blocked = [
  'Issue refunds or credit a customer',
  'Capture, void, or retry a payment',
  'Delete or edit a payment record',
  'Change a payment status or charge a card',
]

function scrollToSection(id: string) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.getElementById(id)?.scrollIntoView({
    behavior: reduced ? 'auto' : 'smooth',
    block: 'start',
  })
}

function LandingPage({ theme, onThemeToggle }: LandingPageProps) {
  const stageRef = useRef<HTMLDivElement>(null)

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const stage = stageRef.current
    if (!stage) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const rect = stage.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width - 0.5
    const y = (event.clientY - rect.top) / rect.height - 0.5
    stage.style.setProperty('--tilt-y', `${x * 6}deg`)
    stage.style.setProperty('--tilt-x', `${2 - y * 5}deg`)
  }

  function resetTilt() {
    const stage = stageRef.current
    if (!stage) return
    stage.style.setProperty('--tilt-y', '-4deg')
    stage.style.setProperty('--tilt-x', '2deg')
  }

  return (
    <div className="landing-page">
      <a className="skip-link" href="#landing-main">Skip to content</a>

      <header className="marketing-header">
        <a className="brand marketing-brand" href="#home" aria-label="IntentDesk home">
          <span className="brand-mark"><BrandMark size={22} /></span>
          <span className="brand-copy">
            <strong>IntentDesk</strong>
            <small>Payment investigations</small>
          </span>
        </a>
        <nav className="marketing-nav" aria-label="Main navigation">
          <button className="nav-link" type="button" onClick={() => scrollToSection('workflow')}>
            How it works
          </button>
          <button className="nav-link" type="button" onClick={() => scrollToSection('limits')}>
            Operating limits
          </button>
          <a className="marketing-signin" href="#sign-in">Demo access</a>
          <ThemeToggle theme={theme} onToggle={onThemeToggle} />
          <a className="button button-primary marketing-cta" href="#sign-in">
            <span className="marketing-cta-label-full">Open the demo</span>
            <span className="marketing-cta-label-compact" aria-hidden="true">Demo</span>
            <ArrowRight size={16} />
          </a>
        </nav>
      </header>

      <main className="landing-main" id="landing-main">
        <section className="landing-hero">
          <div className="hero-copy">
            <p className="eyebrow hero-eyebrow">
              <span className="eyebrow-rule" aria-hidden="true" />
              A read-only payment desk
            </p>
            <h1 className="display-1">
              Payment investigations, <em>on the record.</em>
            </h1>
            <p className="hero-description">
              Say what you need to find. IntentDesk turns the request into a
              short, reviewable plan, checks the result against the ledger, and
              keeps the receipt.
            </p>
            <div className="hero-actions">
              <a className="button button-primary hero-primary" href="#sign-in">
                Open the demo workspace
                <ArrowRight size={17} />
              </a>
              <button
                className="hero-secondary"
                type="button"
                onClick={() => scrollToSection('workflow')}
              >
                Read the method
                <span aria-hidden="true">↓</span>
              </button>
            </div>
            <p className="hero-disclaimer">
              <ShieldCheck size={16} />
              Synthetic records only. No payment provider is connected.
            </p>
          </div>

          <div className="hero-visual">
            <div className="visual-caption">
              <span>Demo ledger</span>
              <span className="visual-caption-dot" />
              <span>Today · 09:08</span>
            </div>

            <div
              className="ledger-stage"
              ref={stageRef}
              onPointerMove={handlePointerMove}
              onPointerLeave={resetTilt}
            >
              <div className="ledger-sheet ledger-sheet-back" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
              </div>
              <div className="ledger-sheet ledger-sheet-mid" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>

              <article className="ledger-slip" aria-label="Example payment investigation">
                <div className="slip-topline">
                  <span className="slip-kicker">Payment attempt</span>
                  <span className="slip-id">PAY-8062</span>
                </div>

                <div className="slip-main">
                  <div>
                    <span className="slip-label">Amount</span>
                    <strong className="slip-amount">₹5,490</strong>
                  </div>
                  <span className="status-mark failed">
                    <span aria-hidden="true" />
                    Failed
                  </span>
                </div>

                <dl className="slip-facts">
                  <div><dt>Customer</dt><dd>Kabir Shah</dd></div>
                  <div><dt>Method</dt><dd>Card</dd></div>
                  <div><dt>Reason</dt><dd>Do not honor</dd></div>
                </dl>

                <div className="slip-rule" />

                <div className="slip-plan">
                  <p>“Show today’s failed payments, grouped by reason.”</p>
                  <ol>
                    <li><span>1</span> Set date to today</li>
                    <li><span>2</span> Filter to failed</li>
                    <li><span>3</span> Group by reason</li>
                  </ol>
                </div>

                <div className="slip-footer">
                  <span className="slip-capability">read-only · 3 actions</span>
                  <span className="slip-verified"><Check size={13} weight="bold" /> Verified</span>
                </div>

                <span className="ledger-stamp" aria-hidden="true">
                  <span>Checked</span>
                  <strong>4 / 4</strong>
                </span>
              </article>
            </div>

            <div className="hero-note">
              <span className="hero-note-mark"><Check size={15} weight="bold" /></span>
              <span>Nothing runs until you review the plan</span>
            </div>
          </div>
        </section>

        <section className="principle-strip" aria-label="IntentDesk principles">
          <p>The working method</p>
          <div><span>01</span> Make the plan visible</div>
          <div><span>02</span> Check the selection</div>
          <div><span>03</span> Keep the receipt</div>
        </section>

        <section className="workflow-section" id="workflow">
          <div className="section-intro">
            <p className="eyebrow">From request to verified result</p>
            <h2 className="display-2">A short workflow with clear checkpoints.</h2>
            <p>
              No hidden actions. The request, the proposed steps, the result, and
              the audit trail stay in one place.
            </p>
          </div>

          <div className="method-grid">
            <article className="method-step">
              <div className="method-step-head">
                <span className="method-number">01</span>
                <span className="method-icon"><BrandMark size={18} /></span>
              </div>
              <h3>Describe the outcome</h3>
              <p>
                Ask for a status, a date range, a customer, or a specific payment
                ID in everyday language.
              </p>
              <div className="method-sample">
                <span>Request</span>
                <code>failed payments · last 7 days · by reason</code>
              </div>
            </article>

            <article className="method-step">
              <div className="method-step-head">
                <span className="method-number">02</span>
                <span className="method-icon"><ShieldCheck size={18} /></span>
              </div>
              <h3>Review the plan</h3>
              <p>
                Every action is checked against a fixed allow-list. Mutations are
                refused before they reach the workspace.
              </p>
              <div className="method-sample">
                <span>Capability</span>
                <code>payments.filter · payments.verify</code>
              </div>
            </article>

            <article className="method-step">
              <div className="method-step-head">
                <span className="method-number">03</span>
                <span className="method-icon"><ClockCounterClockwise size={18} /></span>
              </div>
              <h3>Verify and record</h3>
              <p>
                The selection is checked in both directions: no false positives,
                no omitted matches, and no record changed.
              </p>
              <div className="method-sample">
                <span>Audit</span>
                <code>5 events · read-only confirmed</code>
              </div>
            </article>
          </div>
        </section>

        <section className="limits-section" id="limits">
          <div className="limits-intro">
            <p className="eyebrow">Operating limits</p>
            <h2 className="display-2">Useful, because it knows what not to do.</h2>
            <p>
              This prototype is deliberately narrow. The boundary is part of the
              product, not a footnote.
            </p>
            <a className="text-link" href="#sign-in">
              Try the demo
              <ArrowRight size={16} />
            </a>
          </div>

          <div className="limits-table" role="group" aria-label="Allowed and blocked capabilities">
            <div className="limits-column allowed">
              <h3><Check size={16} weight="bold" /> Allowed</h3>
              <ul>
                {allowed.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
            <div className="limits-column blocked">
              <h3><X size={16} weight="bold" /> Blocked</h3>
              <ul>
                {blocked.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          </div>
        </section>
      </main>

      <footer className="marketing-footer">
        <a className="footer-brand" href="#home">
          <span className="brand-mark small"><BrandMark size={16} /></span>
          IntentDesk
        </a>
        <span>SNH’26 · WD-05 · Individual entry · Fictional payment data</span>
        <a href="#sign-in">Enter demo workspace <ArrowRight size={14} /></a>
      </footer>
    </div>
  )
}

export default LandingPage
