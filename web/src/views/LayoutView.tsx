import { useState, type FormEvent } from 'react'
import { api } from '../api'
import { ago, useAction } from '../lib'
import { useStore } from '../store'
import type { Switch } from '../types'
import { Badge, Button, Card, Field, Input, Table, ToggleGroup } from '../ui'
import styles from './layout.module.css'
import page from './page.module.css'
import { Empty, ErrorText, Section } from './Section'

function SwitchTile({ sw, uptime }: { sw: Switch; uptime?: number }) {
  const { busy, error, run } = useAction()
  const [pending, setPending] = useState<Switch['position'] | null>(null)

  const set = (position: Switch['position']) =>
    run(async () => {
      setPending(position)
      try {
        await api.setSwitch(sw.address, position)
      } finally {
        setPending(null)
      }
    })

  return (
    <div className={styles.switch}>
      <div className={styles.switchHead}>
        <span className={styles.switchAddress}>Switch {sw.address}</span>
        <span className={styles.when}>{busy ? 'sending…' : ago(sw.updated_ms, uptime)}</span>
      </div>
      <ToggleGroup
        block
        size="sm"
        aria-label={`Switch ${sw.address} position`}
        value={pending ?? sw.position}
        onValueChange={(p) => p !== sw.position && set(p)}
        items={[
          { value: 'closed', label: 'Closed' },
          { value: 'thrown', label: 'Thrown' },
        ]}
      />
      <ErrorText error={error} />
    </div>
  )
}

function Switches() {
  const { switches, status } = useStore()
  const [address, setAddress] = useState('')
  const [extra, setExtra] = useState<number[]>([])
  const [error, setError] = useState<string | null>(null)

  // Switches seen on the bus, plus any the user added here (not seen yet).
  const known = Object.values(switches)
  const added = extra
    .filter((a) => !switches[a])
    .map((a): Switch => ({ address: a, position: 'closed', updated_ms: null }))
  const list = [...known, ...added].sort((a, b) => a.address - b.address)

  const add = (e: FormEvent) => {
    e.preventDefault()
    const n = Number(address)
    if (!Number.isInteger(n) || n < 1 || n > 2048) {
      setError('Switch addresses are 1 to 2048')
      return
    }
    setError(null)
    setExtra((x) => (x.includes(n) ? x : [...x, n]))
    setAddress('')
  }

  return (
    <Section title="Switches" description="Last commanded or reported position. Tap to throw or close.">
      <form className={styles.addSwitch} onSubmit={add}>
        <Field label="Switch address">
          <Input
            inputMode="numeric"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="e.g. 12"
          />
        </Field>
        <Button type="submit" variant="outline" icon="plus" disabled={!address}>
          Add
        </Button>
      </form>
      <ErrorText error={error} />
      {list.length === 0 ? (
        <Empty>No switches seen yet. They appear when any throttle or panel throws one, or add one above.</Empty>
      ) : (
        <div className={styles.switches}>
          {list.map((sw) => (
            <SwitchTile key={sw.address} sw={sw} uptime={status?.system.uptime_ms} />
          ))}
        </div>
      )}
    </Section>
  )
}

function Sensors() {
  const { sensors } = useStore()
  const list = Object.values(sensors).sort((a, b) => a.address - b.address)
  const occupied = list.filter((s) => s.state === 'occupied').length

  return (
    <Section
      title="Sensors"
      description="Block occupancy and other inputs, as reported on the bus."
      actions={list.length > 0 && <Badge variant={occupied ? 'warning' : 'outline'}>{occupied} occupied</Badge>}
    >
      {list.length === 0 ? (
        <Empty>No sensor reports yet.</Empty>
      ) : (
        <div className={styles.sensors}>
          {list.map((s) => (
            <div key={s.address} className={styles.sensor} data-occupied={s.state === 'occupied' || undefined}>
              <span className={styles.sensorAddress}>{s.address}</span>
              <span className={styles.sensorState}>{s.state === 'occupied' ? 'Occupied' : 'Free'}</span>
            </div>
          ))}
        </div>
      )}
    </Section>
  )
}

const SLOT_BADGE = { in_use: 'success', common: 'info', idle: 'secondary', free: 'outline' } as const

function Slots() {
  const { slots, status } = useStore()
  const { busy, error, run } = useAction()
  const list = Object.values(slots)
    .filter((s) => !s.kind && s.state !== 'free')
    .sort((a, b) => a.slot - b.slot)

  return (
    <Section
      title="Command station slots"
      description="Free slots are hidden."
      actions={
        <Button
          size="sm"
          variant="outline"
          icon="refresh"
          disabled={busy}
          onClick={() => run(() => api.refreshSlots())}
        >
          {busy ? 'Scanning…' : 'Scan slots'}
        </Button>
      }
    >
      <ErrorText error={error} />
      {list.length === 0 ? (
        <Empty>No slot data yet. Scan slots to read them from the command station.</Empty>
      ) : (
        <Card size="sm">
          <Table
            head={
              <>
                <th data-align="right">Slot</th>
                <th data-align="right">Loco</th>
                <th>State</th>
                <th data-align="right">Speed</th>
                <th>Direction</th>
                <th data-align="right">Throttle ID</th>
                <th>Updated</th>
              </>
            }
          >
            {list.map((s) => (
              <tr key={s.slot}>
                <td data-align="right">{s.slot}</td>
                <td data-align="right">
                  <strong>{s.address}</strong>
                </td>
                <td>
                  <Badge variant={SLOT_BADGE[s.state]}>{s.state.replace('_', ' ')}</Badge>
                </td>
                <td data-align="right">{s.speed <= 1 ? (s.speed === 1 ? 'E-stop' : 0) : s.speed - 1}</td>
                <td>{s.direction}</td>
                <td data-align="right">
                  {s.throttle_id}
                  {s.throttle_id === status?.loconet.throttle_id && <span className={page.muted}> (this gateway)</span>}
                </td>
                <td className={page.muted}>{ago(s.updated_ms, status?.system.uptime_ms)}</td>
              </tr>
            ))}
          </Table>
        </Card>
      )}
    </Section>
  )
}

export function LayoutView() {
  return (
    <div className={page.page}>
      <Switches />
      <Sensors />
      <Slots />
    </div>
  )
}
