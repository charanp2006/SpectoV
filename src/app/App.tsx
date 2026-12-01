import { useEffect, useState } from 'react'
import AccessPage from './AccessPage'
import LandingPage from './LandingPage'
import { type Theme } from './ThemeToggle'
import Workspace from './Workspace'

type AppRoute = 'home' | 'sign-in' | 'workspace'
const pageTitles: Record<AppRoute, string> = {
  home: 'IntentDesk — Payment investigations',
  'sign-in': 'Demo access — IntentDesk',
  workspace: 'Payment operations — IntentDesk',
}

function routeFromHash(hash: string): AppRoute | null {
  switch (hash.replace(/^#/, '')) {
    case '':
    case 'home':
      return 'home'
    case 'sign-in':
      return 'sign-in'
    case 'workspace':
      return 'workspace'
    default:
      return null
  }
}

function App() {
  const [route, setRoute] = useState<AppRoute>(
    () => routeFromHash(window.location.hash) ?? 'home',
  )
  const [theme, setTheme] = useState<Theme>(() =>
    window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
  )

  useEffect(() => {
    function syncRoute() {
      const nextRoute = routeFromHash(window.location.hash)
      if (nextRoute) setRoute(nextRoute)
    }

    window.addEventListener('hashchange', syncRoute)
    return () => window.removeEventListener('hashchange', syncRoute)
  }, [])

  useEffect(() => {
    document.title = pageTitles[route]
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      'content',
      theme === 'dark' ? '#111916' : '#f0f2ed',
    )
  }, [route, theme])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [route])

  function toggleTheme() {
    setTheme((current) => current === 'light' ? 'dark' : 'light')
  }

  return (
    <div className="theme-root" data-theme={theme}>
      {route === 'workspace' ? (
        <Workspace theme={theme} onThemeToggle={toggleTheme} />
      ) : route === 'sign-in' ? (
        <AccessPage theme={theme} onThemeToggle={toggleTheme} />
      ) : (
        <LandingPage theme={theme} onThemeToggle={toggleTheme} />
      )}
    </div>
  )
}

export default App
