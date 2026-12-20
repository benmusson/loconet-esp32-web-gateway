import {
  hashFor,
  Icon,
  useHashRoute,
  useScrollRestoration,
  useTheme,
} from '@esp32-web/ui'
import {
  ChristmasLights,
  ConnectionBadge,
  EXTRA_THEMES,
  GatewayConnection,
  OfflineNotice,
  Snowfall,
  ThemePicker,
} from '@loconet-gateway/common'
import { useEffect, useState } from 'react'

import useSettings from '../../hooks/useSettings'
import useTrain from '../../hooks/useTrain'
import HomePage from '../../pages/Home'
import SettingsPage from '../../pages/Settings'
import SetupPage from '../../pages/Setup'
import { trainStore } from '../../store'
import './app.css'

export const THEME_KEY = 'loconet-train-theme'
export const SETUP_SKIPPED_KEY = 'loconet-train-setup-skipped'

const routes = ['home', 'settings', 'setup'] as const

/**
 * The Christmas Train app: the show on the home screen, settings behind guest mode, and a
 * first-time setup while the train has never been set up.
 */
export default function App() {
  const route = useHashRoute(routes, 'home')
  const { theme, setPreference } = useTheme(
    THEME_KEY,
    EXTRA_THEMES,
    'christmas'
  )
  const connection = useTrain((state) => state.connection)
  const synced = useTrain((state) => state.snapshots > 0)
  const settings = useSettings()
  const [skipped, setSkipped] = useState(
    () => localStorage.getItem(SETUP_SKIPPED_KEY) !== null
  )
  const needsSetup = settings.data?.saved === false && !skipped
  const guest = settings.data?.config.guest_mode ?? false
  const christmas = theme === 'christmas'
  useScrollRestoration(route)

  useEffect(() => {
    if (needsSetup && route === 'home') location.replace(hashFor('setup'))
  }, [needsSetup, route])

  const skip = () => {
    localStorage.setItem(SETUP_SKIPPED_KEY, '1')
    setSkipped(true)
    location.hash = hashFor('home')
  }

  return (
    <div className="app">
      <GatewayConnection store={trainStore} />
      {christmas && <Snowfall />}
      <header className="app-header christmas-header">
        <a className="app-brand" href={hashFor('home')}>
          <span className="app-mark christmas-mark">
            <Icon name="treePine" size={20} />
          </span>
          <span className="app-name">Christmas Train</span>
        </a>
        <div className="app-tools">
          <ConnectionBadge connection={connection} />
          <ThemePicker theme={theme} onThemeChange={setPreference} />
        </div>
        {christmas && <ChristmasLights />}
      </header>
      <main className="app-main christmas-above-snow">
        <OfflineNotice connection={connection} synced={synced} />
        {route === 'home' && <HomePage setupSkipped={skipped} />}
        {route === 'settings' && <SettingsPage />}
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
        {route === 'home' ? (
          <a href={hashFor('settings')}>
            {guest ? 'Settings (locked)' : 'Settings'}
          </a>
        ) : (
          <a href={hashFor('home')}>Back to the show</a>
        )}
        <a href="/station/">Command Station</a>
      </footer>
    </div>
  )
}
