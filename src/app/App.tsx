import { useEffect, useState } from 'react'
import AccessPage from './AccessPage'
import ErrorBoundary from './ErrorBoundary'
import LandingPage from './LandingPage'
import { canonicalPath, parseRoute, type RouteState } from './routing'
import { getPreferredTheme, storeTheme, themeColor, type Theme } from './theme'
import Workspace from './Workspace'

const pageTitles: Record<RouteState['route'], string> = {
  home: 'IntentDesk — Verified payment investigations',
  'sign-in': 'Demo access — IntentDesk',
  workspace: 'Payment investigations — IntentDesk',
}

function migrateLegacyHash() {
  const hash = window.location.hash
  if (!hash.startsWith('#')) return

  const parsed = parseRoute(hash)
  if (!parsed) return

  const [, query = ''] = hash.slice(1).split('?')
  const params = new URLSearchParams(query)
  params.delete('section')
  const search = params.toString()

  window.history.replaceState(
    null,
    '',
    `${canonicalPath(parsed)}${search ? `?${search}` : ''}`,
  )
}

function initialRoute(): RouteState {
  migrateLegacyHash()
  const parsed = parseRoute(window.location.pathname + window.location.search)

  if (parsed) return parsed

  window.history.replaceState(null, '', '/')
  return { route: 'home' }
}

function App() {
  const [routeState, setRouteState] = useState<RouteState>(initialRoute)
  const [theme, setTheme] = useState<Theme>(getPreferredTheme)
  const route = routeState.route

  useEffect(() => {
    function syncRoute() {
      const parsed = parseRoute(window.location.pathname + window.location.search)
      if (parsed) {
        setRouteState(parsed)
        return
      }

      window.history.replaceState(null, '', '/')
      setRouteState({ route: 'home' })
    }

    function handleDocumentClick(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return
      }

      const target = event.target instanceof Element ? event.target : null
      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null
      if (!anchor || anchor.target || anchor.hasAttribute('download')) return

      const href = anchor.getAttribute('href')
      if (
        !href ||
        href.startsWith('#') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:')
      ) {
        return
      }

      const url = new URL(anchor.href, window.location.href)
      if (url.origin !== window.location.origin) return

      const parsed = parseRoute(url.pathname + url.search)
      if (!parsed) return

      event.preventDefault()
      window.history.pushState(null, '', `${url.pathname}${url.search}`)
      setRouteState(parsed)
    }

    window.addEventListener('popstate', syncRoute)
    document.addEventListener('click', handleDocumentClick)
    return () => {
      window.removeEventListener('popstate', syncRoute)
      document.removeEventListener('click', handleDocumentClick)
    }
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
