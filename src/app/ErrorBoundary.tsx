import { Component, type ErrorInfo, type ReactNode } from 'react'
import { ArrowCounterClockwise, House } from '@phosphor-icons/react'
import BrandMark from './BrandMark'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  error: Error | null
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('IntentDesk failed to render', error, info.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children

    return (
      <main className="crash-page">
        <div className="crash-card">
          <span className="brand-mark"><BrandMark size={24} /></span>
          <p className="eyebrow">Something went wrong</p>
          <h1 className="heading-2">The workspace stopped rendering.</h1>
          <p className="crash-copy">
            Your demo data is stored only in this browser. Reload to start a
            clean session, or return to the overview.
          </p>
          <pre className="crash-detail">{this.state.error.message}</pre>
          <div className="crash-actions">
            <button
              className="button button-primary"
              type="button"
              onClick={() => window.location.reload()}
            >
              <ArrowCounterClockwise size={17} />
              Reload workspace
            </button>
            <a className="button button-secondary" href="#home">
              <House size={17} />
              Back to overview
            </a>
          </div>
        </div>
      </main>
    )
  }
}

export default ErrorBoundary
