import { useEffect, useState } from 'react'
import { api } from './api'
import styles from './App.module.css'
import { useAction } from './lib'
import { useStore } from './store'
import { Badge, Button, Icon, TabLinks, useTheme } from './ui'
import { LayoutView } from './views/LayoutView'
import { MonitorView } from './views/MonitorView'
import { SystemView } from './views/SystemView'
import { ThrottlesView } from './views/ThrottlesView'

const VIEWS = [
  { id: 'throttles', label: 'Throttles', view: ThrottlesView },
  { id: 'layout', label: 'Layout', view: LayoutView },
  { id: 'monitor', label: 'Monitor', view: MonitorView },
  { id: 'system', label: 'System', view: SystemView },
] as const

type ViewId = (typeof VIEWS)[number]['id']

function currentView(): ViewId {
  const id = location.hash.replace(/^#\/?/, '')
  return VIEWS.find((v) => v.id === id)?.id ?? 'throttles'
}

const POWER_BADGE = {
  on: { variant: 'success', label: 'Track on' },
  off: { variant: 'secondary', label: 'Track off' },
  estop: { variant: 'destructive', label: 'Emergency stop' },
  unknown: { variant: 'outline', label: 'Track power unknown' },
} as const

function PowerControl() {
  const { power } = useStore()
  const { busy, error, run } = useAction()
  const badge = POWER_BADGE[power.state]
  const on = power.state === 'on'

  return (
    <div className={styles.power} title={error ?? undefined}>
      <Badge variant={badge.variant} dot>
        {badge.label}
      </Badge>
      <Button
        size="sm"
        variant="outline"
        icon="power"
        disabled={busy}
        onClick={() => run(() => api.setPower(on ? 'off' : 'on'))}
        aria-label={on ? 'Turn track power off' : 'Turn track power on'}
      >
        {on ? 'Off' : 'On'}
      </Button>
      <Button
        size="sm"
        variant="danger"
        icon="octagonX"
        disabled={busy}
        onClick={() => run(() => api.setPower('estop'))}
      >
        Stop all
      </Button>
    </div>
  )
}

export function App() {
  const { connected, status } = useStore()
  const [view, setView] = useState<ViewId>(currentView)
  const [theme, toggleTheme] = useTheme()

  useEffect(() => {
    const onHash = () => setView(currentView())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const View = VIEWS.find((v) => v.id === view)!.view

  return (
    <div className={styles.app}>
      <header className={styles.topbar}>
        <div className={styles.brand}>
          <span className={styles.brandMark}>
            <Icon name="train" size={18} />
          </span>
          <span className={styles.brandName}>LocoNet Gateway</span>
          {connected ? (
            <Badge variant="success" dot>
              Live
            </Badge>
          ) : (
            <Badge variant="warning" dot>
              Reconnecting…
            </Badge>
          )}
        </div>
        <div className={styles.right}>
          <PowerControl />
          <Button
            size="icon-sm"
            variant="ghost"
            icon={theme === 'dark' ? 'sun' : 'moon'}
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Light theme' : 'Dark theme'}
          />
        </div>
      </header>

      <div className={styles.nav}>
        <TabLinks
          block
          aria-label="Sections"
          current={view}
          items={VIEWS.map((v) => ({ id: v.id, label: v.label, href: `#/${v.id}` }))}
        />
      </div>

      <main className={styles.content}>
        <View />
      </main>

      <footer className={styles.footer}>
        {status ? `${status.wifi.hostname}.local · firmware ${status.firmware.version} · ` : ''}
        <a href="/docs">API docs</a>
      </footer>
    </div>
  )
}
