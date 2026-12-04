import { MoonStars, Sun } from '@phosphor-icons/react'
import type { Theme } from './theme'

export type { Theme } from './theme'

interface ThemeToggleProps {
  theme: Theme
  onToggle: () => void
}

function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  const nextTheme = theme === 'light' ? 'dark' : 'light'

  return (
    <button
      className="icon-button theme-toggle"
      type="button"
      aria-label={`Switch to ${nextTheme} theme`}
      aria-pressed={theme === 'dark'}
      title={`Switch to ${nextTheme} theme`}
      onClick={onToggle}
    >
      <span className="theme-toggle-icon" aria-hidden="true">
        {theme === 'dark' ? <Sun size={18} /> : <MoonStars size={18} />}
      </span>
    </button>
  )
}

export default ThemeToggle
