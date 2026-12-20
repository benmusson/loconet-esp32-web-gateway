import { hashFor, Icon, useHashRoute, useTheme } from '@esp32-web/ui'
import {
  ChristmasLights,
  EXTRA_THEMES,
  GatewayConnection,
  OfflineNotice,
  Snowfall,
  ThemePicker,
} from '@loconet-gateway/common'
import { useEffect, useRef, useState } from 'react'

import useSettings from '../../hooks/useSettings'
import useTrain from '../../hooks/useTrain'
import HomePage from '../../pages/Home'
import SeasonPage from '../../pages/Season'
import SettingsPage from '../../pages/Settings'
import SetupPage from '../../pages/Setup'
import {
  confirmLeave,
  hasUnsaved,
  settingsResource,
  trainStore,
} from '../../store'
import './app.css'

export const THEME_KEY = 'loconet-train-theme'
export const SETUP_SKIPPED_KEY = 'loconet-train-setup-skipped'

const routes = ['home', 'settings', 'season', 'setup'] as const

/**
 * The Christmas Train app: the show on the home screen, settings and the season's jobs behind
 * guest mode, and a first-time setup while the train has never been set up.
 */
export default function App() {
  const route = useHashRoute(routes, 'home')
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
  const previous = useRef(route)

  useEffect(() => {
    if (previous.current === route) return
    if (previous.current === 'settings' && hasUnsaved() && !confirmLeave()) {
      location.hash = hashFor('settings')
      return
    }
    previous.current = route
    window.scrollTo(0, 0)
  }, [route])

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (hasUnsaved()) event.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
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
      {christmas && route === 'home' && <Snowfall />}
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
        {route !== 'home' && route !== 'setup' && (
          <a className="app-back" href={hashFor('home')}>
            <Icon name="chevronLeft" size={18} />
            Back to the show
          </a>
        )}
        {route === 'home' && <HomePage setupSkipped={skipped} />}
        {route === 'settings' && <SettingsPage />}
        {route === 'season' && <SeasonPage />}
        {route === 'setup' && (
          <SetupPage
            onSkip={skip}
            onDone={() => {
              location.hash = hashFor('home')
            }}
          />
        )}
      </main>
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
