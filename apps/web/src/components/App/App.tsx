import {
  Button,
  hashFor,
  Icon,
  TabLinks,
  useHashRoute,
  useTheme,
} from '@esp32-web/ui'

import useGateway from '../../hooks/useGateway'
import ConnectionBadge from '../ConnectionBadge'
import GatewayConnection from '../GatewayConnection'
import OfflineNotice from '../OfflineNotice'
import PowerControl from '../PowerControl'
import TransmitFailures from '../TransmitFailures'
import { pageIds, pages } from './pages'
import './app.css'

export const THEME_KEY = 'loconet-gateway-theme'

/**
 * The gateway UI: header with connection and track power, page tabs, and the current page.
 */
export default function App() {
  const route = useHashRoute(pageIds, 'throttles')
  const { theme, toggle } = useTheme(THEME_KEY)
  const firmware = useGateway((state) => state.status?.firmware.version)
  const hostname = useGateway((state) => state.status?.network.hostname)
  const { Page } = pages[route]

  return (
    <div className="app">
      <GatewayConnection />
      <header className="app-header">
        <div className="app-brand">
          <span className="app-mark">
            <Icon name="train" size={18} />
          </span>
          <span className="app-name">LocoNet Gateway</span>
          <ConnectionBadge />
        </div>
        <div className="app-tools">
          <PowerControl />
          <Button
            size="sm"
            variant="ghost"
            icon={theme === 'dark' ? 'sun' : 'moon'}
            aria-label={theme === 'dark' ? 'Use light theme' : 'Use dark theme'}
            onClick={toggle}
          />
        </div>
      </header>
      <div className="app-nav">
        <TabLinks
          aria-label="Pages"
          current={route}
          items={pageIds.map((id) => ({
            id,
            label: pages[id].label,
            href: hashFor(id),
          }))}
        />
      </div>
      <main className="app-main">
        <div className="app-notices">
          <OfflineNotice />
          <TransmitFailures />
        </div>
        <Page />
      </main>
      <footer className="app-footer">
        {hostname && firmware
          ? `${hostname}.local · firmware ${firmware}`
          : 'LocoNet Gateway'}
      </footer>
    </div>
  )
}
