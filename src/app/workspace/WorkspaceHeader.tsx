import {
  ClockCounterClockwise,
  SignOut,
  SquaresFour,
} from '@phosphor-icons/react'
import ThemeToggle, { type Theme } from '../ThemeToggle'
import BrandMark from '../BrandMark'
import type { WorkspaceSection } from '../routing'

type BackendStatus = 'connecting' | 'online' | 'offline'

interface WorkspaceHeaderProps {
  theme: Theme
  activeSection: WorkspaceSection
  backendStatus: BackendStatus
  onThemeToggle: () => void
  onNavigate: (section: WorkspaceSection) => void
}

function WorkspaceHeader({
  theme,
  activeSection,
  backendStatus,
  onThemeToggle,
  onNavigate,
}: WorkspaceHeaderProps) {
  const statusLabel =
    backendStatus === 'online'
      ? 'API connected'
      : backendStatus === 'connecting'
        ? 'Connecting API'
        : 'Local fallback'
  return (
    <header className="topbar desk-bar">
      <div className="desk-bar-inner">
        <button
          className="desk-brand"
          type="button"
          aria-label="IntentDesk payment workspace"
          onClick={() => onNavigate('payments')}
        >
          <span className="desk-brand-mark"><BrandMark size={21} /></span>
          <span className="desk-brand-copy">
            <strong>IntentDesk</strong>
            <small>Payment desk</small>
          </span>
        </button>

        <nav className="desk-nav" aria-label="Workspace navigation">
          <button
            className={`desk-nav-item${activeSection === 'payments' ? ' active' : ''}`}
            type="button"
            aria-current={activeSection === 'payments' ? 'page' : undefined}
            onClick={() => onNavigate('payments')}
          >
            <SquaresFour size={16} />
            Payments
          </button>
          <button
            className={`desk-nav-item${activeSection === 'activity' ? ' active' : ''}`}
            type="button"
            aria-current={activeSection === 'activity' ? 'page' : undefined}
            onClick={() => onNavigate('activity')}
          >
            <ClockCounterClockwise size={16} />
            Activity
          </button>
        </nav>

        <div className="desk-bar-actions">
          <span className={`desk-status desk-status-${backendStatus}`} title={`${statusLabel} · synthetic SQLite ledger`}>
            <span className="desk-status-dot" aria-hidden="true" />
            {statusLabel}
          </span>
          <span className="desk-profile">
            <span className="avatar" aria-hidden="true">AM</span>
            <span className="desk-profile-copy">
              <strong>Alex Morgan</strong>
              <small>Support analyst</small>
            </span>
          </span>
          <ThemeToggle theme={theme} onToggle={onThemeToggle} />
          <a className="desk-exit" href="/" aria-label="Exit demo workspace">
            <SignOut size={16} />
            <span>Exit</span>
          </a>
        </div>
      </div>
    </header>
  )
}

export default WorkspaceHeader
