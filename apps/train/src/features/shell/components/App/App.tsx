/* SPDX-License-Identifier: GPL-3.0-or-later */

import {
  ChristmasLights,
  EXTRA_THEMES,
  GatewayConnection,
  OfflineNotice,
  ThemePicker,
} from '@loconet-web-gateway/common'
import {
  hashFor,
  Icon,
  Preloaded,
  preloadable,
  useHashRoute,
  useTheme,
  whenIdle,
} from '@loconet-web-gateway/ui'
import {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'

import useSettings from '../../../../hooks/useSettings'
import useTrain from '../../../../hooks/useTrain'
import HomePage from '../../../../pages/Home'
import SettingsPage from '../../../../pages/Settings'
import {
  hasUnsaved,
  saveStoredDraft,
  settingsResource,
  storeDraft,
  trainStore,
} from '../../../../store'
import useStableHeight from '../../hooks/useStableHeight'
import shouldBlockLeave from '../../utils/shouldBlockLeave'
import LeaveSheet from '../LeaveSheet'
import './app.css'

const seasonPage = preloadable(() => import('../../../../pages/Season'))
const setupPage = preloadable(() => import('../../../../pages/Setup'))

export const THEME_KEY = 'loconet-train-theme'
const SETUP_SKIPPED_KEY = 'loconet-train-setup-skipped'

const routes = ['home', 'settings', 'season', 'setup'] as const

type Route = (typeof routes)[number]

/**
 * The Christmas Train app: the railway station on the home screen, settings and the season's jobs behind
 * guest mode, and a first-time setup while the train has never been set up.
 */
export default function App() {
  const asked = useHashRoute(routes, 'home')
  const [route, setRoute] = useState<Route>(asked)
  const [leavingFor, setLeavingFor] = useState<Route | null>(null)
  const [saving, setSaving] = useState(false)
  const { theme, setPreference } = useTheme(
    THEME_KEY,
    EXTRA_THEMES,
    'christmas'
  )
  const connection = useTrain((state) => state.connection)
  const snapshots = useTrain((state) => state.snapshots)
  const synced = snapshots > 0
  const settings = useSettings()
  const [skipped, setSkipped] = useState(
    () => localStorage.getItem(SETUP_SKIPPED_KEY) !== null
  )
  const needsSetup = settings.data?.saved === false && !skipped
  const guest = settings.data?.config.guest_mode ?? false
  const christmas = theme === 'christmas'

  const shownRoute = useRef(route)
  useStableHeight()

  useEffect(() => {
    if (asked === route) return
    if (shouldBlockLeave(route, asked, hasUnsaved())) {
      setLeavingFor(asked)
      location.replace(hashFor(route))
      return
    }
    setRoute(asked)
  }, [asked, route])

  useLayoutEffect(() => {
    if (shownRoute.current === route) return
    shownRoute.current = route
    window.scrollTo(0, 0)
  }, [route])

  useEffect(
    () =>
      whenIdle(() => {
        seasonPage.preload()
        setupPage.preload()
      }),
    []
  )

  const stay = useCallback(() => setLeavingFor(null), [])

  const leave = () => {
    if (leavingFor === null) return
    setLeavingFor(null)
    location.hash = hashFor(leavingFor)
  }

  const discardAndLeave = () => {
    storeDraft(null)
    leave()
  }

  const saveAndLeave = async () => {
    setSaving(true)
    const saved = await saveStoredDraft()
    setSaving(false)
    if (saved) leave()
    else stay()
  }

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (hasUnsaved()) event.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [])

  useEffect(() => {
    settingsResource.load()
  }, [])

  useEffect(() => {
    if (snapshots > 0) settingsResource.load()
  }, [snapshots])

  useEffect(() => {
    if (needsSetup && route === 'home') location.replace(hashFor('setup'))
  }, [needsSetup, route])

  const skip = () => {
    localStorage.setItem(SETUP_SKIPPED_KEY, '1')
    setSkipped(true)
    location.hash = hashFor('home')
  }

  return (
    <div className="app train-app">
      <GatewayConnection store={trainStore} />
      <header className="app-header christmas-header">
        <a className="app-brand" href={hashFor('home')}>
          <span className="app-mark christmas-mark">
            <Icon name="treePine" size={20} />
          </span>
          <span className="app-name">Christmas Train</span>
        </a>
        <nav className="app-tools" aria-label="App">
          {guest && (
            <a
              className="app-link"
              href={hashFor('settings')}
              title="Settings are locked for visitors. Tap to unlock."
            >
              <Icon name="lock" size={18} />
              <span>Locked</span>
            </a>
          )}
          {!guest && (
            <>
              <a
                className="app-link"
                href={hashFor('season')}
                aria-current={route === 'season' ? 'page' : undefined}
              >
                <Icon name="calendar" size={18} />
                <span>Season</span>
              </a>
              <a
                className="app-link"
                href={hashFor('settings')}
                aria-current={route === 'settings' ? 'page' : undefined}
              >
                <Icon name="sliders" size={18} />
                <span>Settings</span>
              </a>
            </>
          )}
          <a className="app-link app-wide-only" href="/station/">
            <Icon name="gauge" size={18} />
            <span>Command Station</span>
          </a>
          <span className="app-wide-only theme-picker">
            <ThemePicker theme={theme} onThemeChange={setPreference} />
          </span>
        </nav>
        {christmas && <ChristmasLights />}
      </header>
      <main className="app-main christmas-above-snow" data-route={route}>
        <OfflineNotice connection={connection} synced={synced} />
        {route !== 'home' && (
          <a
            className="app-back"
            href={hashFor('home')}
            onClick={(event) => {
              if (route !== 'setup' || !needsSetup) return
              event.preventDefault()
              skip()
            }}
          >
            <Icon name="chevronLeft" size={18} />
            Back to the station
          </a>
        )}
        <Suspense>
          {route === 'home' && <HomePage setupSkipped={skipped} />}
          {route === 'settings' && <SettingsPage />}
          {route === 'season' && <Preloaded view={seasonPage} props={{}} />}
          {route === 'setup' && (
            <Preloaded
              view={setupPage}
              props={{
                onSkip: skip,
                onDone: () => {
                  location.hash = hashFor('home')
                },
              }}
            />
          )}
        </Suspense>
      </main>
      {leavingFor !== null && (
        <LeaveSheet
          busy={saving}
          onSave={saveAndLeave}
          onDiscard={discardAndLeave}
          onStay={stay}
        />
      )}
      <footer className="app-footer christmas-above-snow">
        <span className="app-narrow-only theme-picker">
          <ThemePicker theme={theme} onThemeChange={setPreference} />
        </span>
        <a href="/station/">
          <Icon name="gauge" size={16} />
          Command Station
        </a>
      </footer>
    </div>
  )
}
