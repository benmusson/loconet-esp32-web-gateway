/* SPDX-License-Identifier: GPL-3.0-or-later */

import {
  ChristmasLights,
  EXTRA_THEMES,
  GatewayConnection,
  OfflineNotice,
  ThemePicker,
} from '@loconet-web-gateway/common'
import {
  Icon,
  useHashRoute,
  useMediaQuery,
  useScrollRestoration,
  useShortcut,
  useTheme,
  ViewStack,
} from '@loconet-web-gateway/ui'
import { useCallback, useState } from 'react'

import StationIcon from '../../../../components/StationIcon'
import useGateway from '../../../../hooks/useGateway'
import { gatewayStore } from '../../../../store'
import CommandPalette from '../../../palette/components/CommandPalette'
import usePageShortcuts from '../../hooks/usePageShortcuts'
import usePowerShortcut from '../../hooks/usePowerShortcut'
import usePrefetch from '../../hooks/usePrefetch'
import ConnectionBadge from '../ConnectionBadge'
import MoreSheet from '../MoreSheet'
import PhoneNav from '../PhoneNav'
import PowerBanner from '../PowerBanner'
import PowerControl from '../PowerControl'
import SideNav from '../SideNav'
import Snowfall from '../Snowfall'
import Toaster from '../Toaster'
import TransmitFailures from '../TransmitFailures'
import { pageIds, pageViews } from './pages'
import './app.css'

export const THEME_KEY = 'loconet-station-theme'

const PHONE_QUERY = '(max-width: 719px)'
const RAIL_QUERY = '(max-width: 1099px)'

/**
 * The Command Station. On a computer a sidebar holds the pages, track power and the command
 * palette (Ctrl or Cmd and K); it narrows to icons on a tablet. On a phone a header holds track
 * power, and a bar at the bottom the main pages with a Stop all button in its middle. Pages stay mounted once
 * visited, so switching between them is instant and keeps their state.
 */
export default function App() {
  const route = useHashRoute(pageIds, 'overview')
  const { theme, setPreference } = useTheme(THEME_KEY, EXTRA_THEMES)
  const phone = useMediaQuery(PHONE_QUERY)
  const rail = useMediaQuery(RAIL_QUERY)
  const connection = useGateway((state) => state.connection)
  const synced = useGateway((state) => state.snapshots > 0)
  const firmware = useGateway((state) => state.status?.firmware.version)
  const hostname = useGateway((state) => state.status?.network.hostname)
  const [palette, setPalette] = useState(false)
  const [more, setMore] = useState(false)
  const openPalette = useCallback(() => setPalette(true), [])
  const christmas = theme === 'christmas'
  useScrollRestoration(route)
  usePrefetch()
  useShortcut('k', openPalette)
  usePageShortcuts(pageIds)
  usePowerShortcut()

  const mark = (
    <span className="app-mark christmas-mark">
      <Icon name={christmas ? 'treePine' : 'train'} size={18} />
    </span>
  )
  const paletteButton = (
    <button
      type="button"
      className="palette-button"
      aria-label="Open commands"
      title="Commands (Ctrl K)"
      onClick={openPalette}
    >
      <StationIcon name="search" size={15} />
      <span>Commands</span>
      <kbd>Ctrl K</kbd>
    </button>
  )

  return (
    <div
      className="app"
      data-layout={phone ? 'phone' : rail ? 'rail' : 'sidebar'}
    >
      <GatewayConnection store={gatewayStore} />
      {christmas && <Snowfall />}
      {phone ? (
        <header className="app-header christmas-header">
          {mark}
          <span className="app-name">Command Station</span>
          <ConnectionBadge connection={connection} />
          <PowerControl variant="header" />
          {paletteButton}
          {christmas && <ChristmasLights />}
        </header>
      ) : (
        <aside className="app-sidebar christmas-sidebar">
          <div className="app-brand">
            {mark}
            <span className="app-title">
              <span className="app-name">Command Station</span>
              <span className="app-host">
                {hostname ? `${hostname}.local` : 'LocoNet Gateway'}
              </span>
            </span>
          </div>
          <div className="app-connection">
            <ConnectionBadge connection={connection} />
          </div>
          {paletteButton}
          <SideNav current={route} />
          <div className="app-sidebar-foot">
            <PowerControl variant={rail ? 'rail' : 'side'} />
            <ThemePicker theme={theme} onThemeChange={setPreference} />
            <a
              className="app-sidebar-link"
              href="/"
              title="Christmas Train app"
            >
              <StationIcon name="treePine" size={14} />
              <span>Christmas Train app</span>
            </a>
          </div>
        </aside>
      )}
      <main className="app-main christmas-above-snow">
        {christmas && !phone && (
          <div className="app-lights">
            <ChristmasLights />
          </div>
        )}
        <PowerBanner />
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
        <a href="/">
          Christmas Train app <StationIcon name="externalLink" size={12} />
        </a>
      </footer>
      {phone && (
        <div className="app-dock">
          <PhoneNav current={route} onMore={() => setMore(true)} />
        </div>
      )}
      {phone && (
        <MoreSheet
          open={more}
          theme={theme}
          onThemeChange={setPreference}
          onClose={() => setMore(false)}
        />
      )}
      <CommandPalette open={palette} onClose={() => setPalette(false)} />
      <Toaster />
    </div>
  )
}
