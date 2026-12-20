import { useEffect, useRef, useState, type FormEvent } from 'react'
import { api } from '../api'
import { formatBytes, formatUptime, useAction } from '../lib'
import { useStore } from '../store'
import { Alert, Badge, Button, Card, Field, Input } from '../ui'
import page from './page.module.css'
import { ErrorText, Section } from './Section'

function Overview() {
  const { status } = useStore()
  if (!status) return <Card size="sm">Loading…</Card>
  const { firmware, system, wifi, loconet } = status

  return (
    <div className={page.grid}>
      <Card size="sm" title="Gateway">
        <dl className={page.facts}>
          <dt>Firmware</dt>
          <dd>
            {firmware.version}{' '}
            <span className={page.muted}>
              ({firmware.built}, IDF {firmware.idf})
            </span>
          </dd>
          <dt>Uptime</dt>
          <dd>{formatUptime(system.uptime_ms)}</dd>
          <dt>Last restart</dt>
          <dd>
            {system.reset_reason.replace(/_/g, ' ')}
            {system.reset_reason === 'panic' && (
              <>
                {' '}
                <Badge variant="destructive">crash</Badge>
              </>
            )}
          </dd>
          <dt>App slot</dt>
          <dd>
            {system.partition}{' '}
            <Badge variant={system.ota_state === 'valid' ? 'outline' : 'warning'}>
              {system.ota_state.replace(/_/g, ' ')}
            </Badge>
          </dd>
          <dt>Free memory</dt>
          <dd>
            {formatBytes(system.free_heap)}{' '}
            <span className={page.muted}>(lowest {formatBytes(system.min_free_heap)})</span>
          </dd>
        </dl>
      </Card>

      <Card size="sm" title="Network">
        <dl className={page.facts}>
          <dt>Address</dt>
          <dd>
            <a href={`http://${wifi.hostname}.local/`}>{wifi.hostname}.local</a>
            {wifi.station.ip && <span className={page.muted}> · {wifi.station.ip}</span>}
          </dd>
          <dt>Wi-Fi</dt>
          <dd>
            {wifi.station.connected ? (
              <>
                {wifi.station.ssid} <span className={page.muted}>({wifi.station.rssi} dBm)</span>
              </>
            ) : wifi.station.configured ? (
              `connecting to ${wifi.station.ssid}…`
            ) : (
              'not configured'
            )}
          </dd>
          <dt>Setup network</dt>
          <dd>{wifi.access_point.active ? `${wifi.access_point.ssid} (${wifi.access_point.ip})` : 'off'}</dd>
          <dt>Live clients</dt>
          <dd>{status.websocket_clients}</dd>
        </dl>
      </Card>

      <Card size="sm" title="LocoNet">
        <dl className={page.facts}>
          <dt>Received</dt>
          <dd>
            {loconet.rx_packets} packets
            {loconet.rx_bad_checksum > 0 && (
              <span className={page.muted}> · {loconet.rx_bad_checksum} bad checksum</span>
            )}
            {loconet.rx_dropped > 0 && <span className={page.muted}> · {loconet.rx_dropped} dropped</span>}
          </dd>
          <dt>Sent</dt>
          <dd>
            {loconet.tx_packets} packets
            {loconet.tx_failed > 0 && <span className={page.muted}> · {loconet.tx_failed} failed</span>}
            {loconet.collisions > 0 && <span className={page.muted}> · {loconet.collisions} collisions retried</span>}
          </dd>
          <dt>Track power</dt>
          <dd>{loconet.track_power}</dd>
          <dt>Throttle ID</dt>
          <dd>{loconet.throttle_id}</dd>
        </dl>
      </Card>
    </div>
  )
}

function WifiSettings() {
  const [ssid, setSsid] = useState('')
  const [password, setPassword] = useState('')
  const [hostname, setHostname] = useState('')
  const [saved, setSaved] = useState(false)
  const { busy, error, run } = useAction()

  useEffect(() => {
    api.wifi().then(
      (c) => {
        setSsid(c.ssid)
        setHostname(c.hostname)
      },
      () => {},
    )
  }, [])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    run(async () => {
      await api.setWifi({ ssid, hostname: hostname || undefined, password: password || undefined })
      setSaved(true)
    })
  }

  return (
    <Card
      size="sm"
      title="Wi-Fi"
      description="Saving restarts the gateway. If it can't join the new network, it goes back to the previous one."
    >
      <form className={page.page} style={{ gap: 12 }} onSubmit={submit}>
        <Field label="Network name">
          <Input value={ssid} onChange={(e) => setSsid(e.target.value)} required autoComplete="off" />
        </Field>
        <Field label="Password" hint="Leave blank to keep the saved password.">
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          />
        </Field>
        <Field label="Hostname" hint={`Reachable as ${hostname || 'loconet-gw'}.local`}>
          <Input
            value={hostname}
            onChange={(e) => setHostname(e.target.value.toLowerCase())}
            pattern="[a-z0-9][a-z0-9\-]*"
          />
        </Field>
        <div className={page.actions}>
          <Button type="submit" disabled={busy || !ssid}>
            Save and restart
          </Button>
        </div>
        {saved && (
          <Alert title="Saved. The gateway is restarting.">Reconnect at the new address if you changed it.</Alert>
        )}
        <ErrorText error={error} />
      </form>
    </Card>
  )
}

function FirmwareUpdate() {
  const { status, connected } = useStore()
  const [file, setFile] = useState<File | null>(null)
  const [progress, setProgress] = useState<number | null>(null)
  const [phase, setPhase] = useState<'idle' | 'uploading' | 'restarting' | 'done'>('idle')
  const startVersion = useRef<string | null>(null)
  const { error, run } = useAction()

  // After upload: wait for the gateway to come back and confirm the new image.
  useEffect(() => {
    if (phase === 'restarting' && connected && status && status.system.uptime_ms < 60000) {
      if (status.system.ota_state === 'valid') setPhase('done')
    }
  }, [phase, connected, status])

  const upload = () =>
    run(async () => {
      if (!file) return
      startVersion.current = status?.firmware.version ?? null
      setPhase('uploading')
      setProgress(0)
      try {
        await api.uploadFirmware(file, setProgress)
        setPhase('restarting')
      } catch (e) {
        setPhase('idle')
        throw e
      }
    })

  return (
    <Card
      size="sm"
      title="Firmware update"
      description="Upload build/loconet-esp32-web-gateway.bin. A new image that crashes or can't get on Wi-Fi is rolled back automatically."
    >
      <Field label="Firmware image">
        <Input type="file" accept=".bin" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      </Field>
      <div className={page.actions}>
        <Button icon="upload" disabled={!file || phase === 'uploading' || phase === 'restarting'} onClick={upload}>
          Install
        </Button>
        {phase === 'uploading' && progress != null && (
          <span className={page.muted}>Uploading {Math.round(progress * 100)}%</span>
        )}
      </div>
      {phase === 'restarting' && (
        <Alert title="Installed. Restarting and verifying…">
          The new firmware must stay connected for 15 seconds before it is kept.
        </Alert>
      )}
      {phase === 'done' && status && (
        <Alert title={`Running ${status.firmware.version}`}>
          {startVersion.current === status.firmware.version
            ? 'Same version as before: the upload may have been rolled back. Check the log.'
            : 'The update was confirmed.'}
        </Alert>
      )}
      <ErrorText error={error} />
    </Card>
  )
}

function Diagnostics() {
  const { status, refreshStatus } = useStore()
  const [log, setLog] = useState<string | null>(null)
  const { busy, error, run } = useAction()

  return (
    <Card
      size="sm"
      title="Diagnostics"
      action={
        <Button
          size="sm"
          variant="outline"
          icon="rotateCcw"
          disabled={busy}
          onClick={() =>
            window.confirm('Restart the gateway? Locos keep running on the command station.') && run(() => api.reboot())
          }
        >
          Restart
        </Button>
      }
    >
      <div className={page.actions}>
        <Button size="sm" variant="outline" disabled={busy} onClick={() => run(async () => setLog(await api.log()))}>
          {log ? 'Reload log' : 'Show log'}
        </Button>
        {status?.system.coredump && (
          <>
            <Button
              size="sm"
              variant="outline"
              icon="download"
              onClick={() => (location.href = '/api/system/coredump')}
            >
              Crash dump
            </Button>
            <Button
              size="sm"
              variant="ghost"
              icon="trash"
              disabled={busy}
              onClick={() =>
                run(async () => {
                  await api.deleteCoredump()
                  await refreshStatus()
                })
              }
            >
              Delete dump
            </Button>
          </>
        )}
        <Button size="sm" variant="link" onClick={() => (location.href = '/docs')}>
          API docs
        </Button>
      </div>
      {status?.system.coredump && (
        <Alert variant="warning" title="A crash dump is stored">
          Decode it with the .elf of the exact firmware that crashed: idf.py coredump-info --core coredump.elf
        </Alert>
      )}
      {log != null && (
        <pre
          className={page.mono}
          style={{
            maxHeight: '50vh',
            overflow: 'auto',
            margin: 0,
            padding: 12,
            borderRadius: 8,
            background: 'var(--sc-surface)',
            whiteSpace: 'pre-wrap',
          }}
        >
          {log || '(empty)'}
        </pre>
      )}
      <ErrorText error={error} />
    </Card>
  )
}

export function SystemView() {
  return (
    <div className={page.page}>
      <Section title="System">
        <Overview />
      </Section>
      <div className={page.grid}>
        <WifiSettings />
        <FirmwareUpdate />
      </div>
      <Diagnostics />
    </div>
  )
}
