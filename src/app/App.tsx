import { useEffect, useState } from 'react'
import AccessPage from './AccessPage'
import ErrorBoundary from './ErrorBoundary'
import LandingPage from './LandingPage'
import { parseRoute, type RouteState } from './routing'
import { getPreferredTheme, storeTheme, themeColor, type Theme } from './theme'
import Workspace from './Workspace'

const pageTitles: Record<RouteState['route'], string> = {
  home: 'IntentDesk — Verified payment investigations',
  'sign-in': 'Demo access — IntentDesk',
  workspace: 'Payment investigations — IntentDesk',
}

function initialRoute(): RouteState {
  return parseRoute(window.location.hash) ?? { route: 'home' }
}

function App() {
  const [routeState, setRouteState] = useState<RouteState>(initialRoute)
  const [theme, setTheme] = useState<Theme>(getPreferredTheme)
  const route = routeState.route

  useEffect(() => {
    function syncRoute() {
      const parsed = parseRoute(window.location.hash)
      if (parsed) {
        setRouteState(parsed)
        return
      }

      window.history.replaceState(null, '', '#home')
      setRouteState({ route: 'home' })
    }

    window.addEventListener('hashchange', syncRoute)
    return () => window.removeEventListener('hashchange', syncRoute)
  }, [])

  useEffect(() => {
    document.title = pageTitles[route]
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      'content',
      themeColor(theme),
    )
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
    storeTheme(theme)
  }, [route, theme])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [route])

  function toggleTheme() {
    setTheme((current) => (current === 'light' ? 'dark' : 'light'))
  }

  return (
    <div className="theme-root" data-theme={theme}>
      <ErrorBoundary>
        <div className="route-frame" key={route}>
          {route === 'workspace' ? (
            <Workspace
              theme={theme}
              onThemeToggle={toggleTheme}
              initialSection={routeState.section}
            />
          ) : route === 'sign-in' ? (
            <AccessPage theme={theme} onThemeToggle={toggleTheme} />
          ) : (
            <LandingPage theme={theme} onThemeToggle={toggleTheme} />
          )}
        </div>
      </ErrorBoundary>
    </div>
  )
}

export default App
