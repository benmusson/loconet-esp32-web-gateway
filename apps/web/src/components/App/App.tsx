import {
  hashFor,
  Icon,
  TabLinks,
  useHashRoute,
  useScrollRestoration,
  useTheme,
  ViewStack,
} from '@esp32-web/ui'

import useGateway from '../../hooks/useGateway'
import usePrefetch from '../../hooks/usePrefetch'
import { EXTRA_THEMES, THEME_KEY } from '../../theme'
import ConnectionBadge from '../ConnectionBadge'
import GatewayConnection from '../GatewayConnection'
import OfflineNotice from '../OfflineNotice'
import PowerControl from '../PowerControl'
import Snowfall from '../Snowfall'
import ThemePicker from '../ThemePicker'
import TransmitFailures from '../TransmitFailures'
import { pageIds, pageLabels, pageViews } from './pages'
import './app.css'

/**
 * The gateway UI: header with connection, track power and theme, page tabs, and the pages. Pages
 * stay mounted once visited, so switching between them is instant and keeps their state.
 */
export default function App() {
  const route = useHashRoute(pageIds, 'throttles')
  const { theme, setPreference } = useTheme(THEME_KEY, EXTRA_THEMES)
  const firmware = useGateway((state) => state.status?.firmware.version)
  const hostname = useGateway((state) => state.status?.network.hostname)
  useScrollRestoration(route)
  usePrefetch()

  return (
    <div className="app">
      <GatewayConnection />
      {theme === 'christmas' && <Snowfall />}
      <header className="app-header">
        <div className="app-brand">
          <span className="app-mark">
            <Icon
              name={theme === 'christmas' ? 'treePine' : 'train'}
              size={18}
            />
          </span>
          <span className="app-name">LocoNet Gateway</span>
          <ConnectionBadge />
        </div>
        <div className="app-tools">
          <PowerControl />
          <ThemePicker theme={theme} onThemeChange={setPreference} />
        </div>
      </header>
      <div className="app-nav">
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
      <main className="app-main">
        <div className="app-notices">
          <OfflineNotice />
          <TransmitFailures />
        </div>
        <ViewStack views={pageViews} current={route} />
      </main>
      <footer className="app-footer">
        {hostname && firmware
          ? `${hostname}.local · firmware ${firmware}`
          : 'LocoNet Gateway'}
      </footer>
    </div>
  )
}
