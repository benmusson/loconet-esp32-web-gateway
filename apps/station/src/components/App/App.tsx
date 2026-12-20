import {
  hashFor,
  Icon,
  TabLinks,
  useHashRoute,
  useScrollRestoration,
  useTheme,
  ViewStack,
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

import useGateway from '../../hooks/useGateway'
import usePrefetch from '../../hooks/usePrefetch'
import { gatewayStore } from '../../store'
import PowerControl from '../PowerControl'
import TransmitFailures from '../TransmitFailures'
import { pageIds, pageLabels, pageViews } from './pages'
import './app.css'

export const THEME_KEY = 'loconet-station-theme'

/**
 * The Command Station: header with connection, track power and theme, page tabs, and the pages.
 * Pages stay mounted once visited, so switching between them is instant and keeps their state.
 */
export default function App() {
  const route = useHashRoute(pageIds, 'throttles')
  const { theme, setPreference } = useTheme(THEME_KEY, EXTRA_THEMES)
  const connection = useGateway((state) => state.connection)
  const synced = useGateway((state) => state.snapshots > 0)
  const firmware = useGateway((state) => state.status?.firmware.version)
  const hostname = useGateway((state) => state.status?.network.hostname)
  const christmas = theme === 'christmas'
  useScrollRestoration(route)
  usePrefetch()

  return (
    <div className="app">
      <GatewayConnection store={gatewayStore} />
      {christmas && <Snowfall />}
      <header className="app-header christmas-header">
        <div className="app-brand">
          <span className="app-mark christmas-mark">
            <Icon name={christmas ? 'treePine' : 'train'} size={18} />
          </span>
          <span className="app-name">Command Station</span>
          <ConnectionBadge connection={connection} />
        </div>
        <div className="app-tools">
          <PowerControl />
          <ThemePicker theme={theme} onThemeChange={setPreference} />
        </div>
        {christmas && <ChristmasLights />}
      </header>
      <div className="app-nav christmas-above-snow">
        <TabLinks
          aria-label="Pages"
          current={route}
          items={pageIds.map((id) => ({
            id,
            label: pageLabels[id],
            href: hashFor(id),
          }))}
        />
      </div>
      <main className="app-main christmas-above-snow">
        <div className="app-notices">
          <OfflineNotice connection={connection} synced={synced} />
          <TransmitFailures />
        </div>
        <ViewStack views={pageViews} current={route} />
      </main>
      <footer className="app-footer christmas-above-snow">
        <span>
          {hostname && firmware
            ? `${hostname}.local · firmware ${firmware}`
            : 'LocoNet Gateway'}
        </span>
        <a href="/">Christmas Train</a>
      </footer>
    </div>
  )
}
