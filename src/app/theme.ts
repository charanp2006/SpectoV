export type Theme = 'light' | 'dark'

const THEME_KEY = 'intentdesk.theme.v1'

export function getStoredTheme(): Theme | null {
  try {
    const stored = window.localStorage.getItem(THEME_KEY)
    return stored === 'light' || stored === 'dark' ? stored : null
  } catch {
    return null
  }
}

export function getPreferredTheme(): Theme {
  const stored = getStoredTheme()
  if (stored) return stored

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function storeTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(THEME_KEY, theme)
  } catch {
    // Storage can be unavailable in private or embedded contexts.
  }
}

export function themeColor(theme: Theme): string {
  return theme === 'dark' ? '#151310' : '#f3efe6'
}
