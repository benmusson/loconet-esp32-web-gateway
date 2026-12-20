import { useEffect, useRef, useState, type FormEvent } from 'react'
import { api, ApiError, errorMessage } from '../api'
import { useAction } from '../lib'
import { useStore } from '../store'
import type { Throttle, ThrottleUpdate } from '../types'
import { Alert, Badge, Button, Card, Checkbox, Field, Input, Slider, Toggle, ToggleGroup } from '../ui'
import page from './page.module.css'
import { Empty, ErrorText, Section } from './Section'
import styles from './throttles.module.css'

const SPEED_MAX = 126
const BASIC_FUNCTIONS = 13 // F0..F12 shown by default

/** Sends throttle updates; while one is in flight only the latest speed is kept, so dragging never floods the bus. */
function useThrottleSender(address: number) {
  const { dispatch } = useStore()
  const [error, setError] = useState<string | null>(null)
  const inflight = useRef(false)
  const pendingSpeed = useRef<number | null>(null)

  const send = async (update: ThrottleUpdate) => {
    setError(null)
    try {
      dispatch({ type: 'throttle', throttle: await api.updateThrottle(address, update) })
    } catch (e) {
      setError(errorMessage(e))
      if (e instanceof ApiError && e.body.throttle)
        dispatch({ type: 'throttle', throttle: e.body.throttle as Throttle })
    }
  }

  const flushSpeed = async () => {
    if (inflight.current || pendingSpeed.current === null) return
    const speed = pendingSpeed.current
    pendingSpeed.current = null
    inflight.current = true
    await send({ speed })
    inflight.current = false
    if (pendingSpeed.current !== null) flushSpeed()
  }

  const setSpeed = (speed: number) => {
    pendingSpeed.current = speed
    flushSpeed()
  }

  const busy = () => inflight.current || pendingSpeed.current !== null
  return { send, setSpeed, busy, error }
}

function stateBadge(t: Throttle) {
  switch (t.state) {
    case 'in_use':
      return (
        <Badge variant="success" dot>
          In control
        </Badge>
      )
    case 'requesting':
    case 'claiming':
      return <Badge variant="info">Acquiring…</Badge>
    case 'lost':
      return <Badge variant="destructive">Lost</Badge>
    case 'failed':
      return <Badge variant="destructive">Failed{t.error ? `: ${t.error.replace(/_/g, ' ')}` : ''}</Badge>
    default:
      return <Badge>{t.state}</Badge>
  }
}

function ThrottleCard({ throttle }: { throttle: Throttle }) {
  const { dispatch } = useStore()
  const { send, setSpeed, busy, error } = useThrottleSender(throttle.address)
  const action = useAction()
  const [speed, setLocalSpeed] = useState(throttle.speed)
  const [dragging, setDragging] = useState(false)
  const [showAll, setShowAll] = useState(false)

  // Follow the gateway (e.g. another throttle changed speed) unless we're mid-change.
  useEffect(() => {
    if (!dragging && !busy()) setLocalSpeed(throttle.speed)
  }, [throttle.speed, dragging]) // eslint-disable-line react-hooks/exhaustive-deps

  const changeSpeed = (v: number) => {
    const clamped = Math.max(0, Math.min(SPEED_MAX, v))
    setLocalSpeed(clamped)
    setSpeed(clamped)
  }

  const release = () =>
    action.run(async () => {
      await api.release(throttle.address)
      dispatch({ type: 'throttle-removed', address: throttle.address })
    })

  const retake = () =>
    action.run(async () => {
      try {
        dispatch({ type: 'throttle', throttle: await api.acquire(throttle.address, true) })
      } catch (e) {
        if (e instanceof ApiError && e.body.throttle)
          dispatch({ type: 'throttle', throttle: e.body.throttle as Throttle })
        throw e
      }
    })

  const active = throttle.state === 'in_use'
  const functions = throttle.functions.slice(0, showAll ? throttle.functions.length : BASIC_FUNCTIONS)

  return (
    <Card
      size="sm"
      muted={!active}
      aria-label={`Loco ${throttle.address}`}
      title={
        <span className={styles.title}>
          <span className={styles.number}>{throttle.address}</span>
          {stateBadge(throttle)}
        </span>
      }
      description={`${throttle.slot != null ? `Slot ${throttle.slot}` : 'No slot'} · ${throttle.speed_steps} speed steps`}
      action={
        <Button size="sm" variant="ghost" icon="x" onClick={release} disabled={action.busy}>
          Release
        </Button>
      }
    >
      {!active ? (
        <Alert
          variant="warning"
          title={throttle.state === 'lost' ? 'Another throttle took this loco' : 'Not controlling this loco'}
          action={
            <Button size="sm" variant="outline" onClick={retake} disabled={action.busy}>
              Take control
            </Button>
          }
        >
          {throttle.state === 'lost' ? 'Or the command station freed its slot.' : 'Try again, or release it.'}
        </Alert>
      ) : (
        <>
          <div className={styles.readout} aria-live="polite">
            {throttle.emergency_stop ? (
              <span className={styles.estop}>E-STOP</span>
            ) : (
              <span className={styles.speed}>
                {speed}
                <span className={styles.speedMax}>/ {SPEED_MAX}</span>
              </span>
            )}
            <span className={styles.direction}>{throttle.direction}</span>
          </div>

          <div className={styles.speedRow}>
            <Button
              size="icon-lg"
              variant="outline"
              icon="minus"
              aria-label="Slower"
              onClick={() => changeSpeed(speed - 1)}
            />
            <Slider
              size="lg"
              min={0}
              max={SPEED_MAX}
              value={speed}
              aria-label={`Speed of loco ${throttle.address}`}
              onValueChange={(v) => {
                setDragging(true)
                changeSpeed(v)
              }}
              onValueCommit={() => setDragging(false)}
            />
            <Button
              size="icon-lg"
              variant="outline"
              icon="plus"
              aria-label="Faster"
              onClick={() => changeSpeed(speed + 1)}
            />
          </div>

          <div className={styles.controls}>
            <ToggleGroup
              block
              size="lg"
              aria-label="Direction"
              value={throttle.direction}
              onValueChange={(direction) => send({ direction })}
              items={[
                { value: 'reverse', label: 'Reverse', icon: 'arrowLeft' },
                { value: 'forward', label: 'Forward', icon: 'arrowRight', iconPosition: 'inline-end' },
              ]}
            />
            <Button size="lg" variant="outline" icon="square" onClick={() => changeSpeed(0)}>
              Stop
            </Button>
            <Button
              size="lg"
              variant="danger"
              icon="octagonX"
              onClick={() => {
                setLocalSpeed(0)
                send({ emergency_stop: true })
              }}
            >
              E-stop
            </Button>
          </div>

          <div className={styles.functionsHead}>
            <span>Functions</span>
            <Button size="xs" variant="ghost" onClick={() => setShowAll(!showAll)}>
              {showAll ? 'Show F0–F12' : 'Show F13–F28'}
            </Button>
          </div>
          <div className={styles.functions} role="group" aria-label="Functions">
            {functions.map((on, f) => (
              <Toggle
                key={f}
                variant="solid"
                pressed={on}
                onPressedChange={(next) => send({ functions: { [f]: next } })}
              >
                F{f}
              </Toggle>
            ))}
          </div>
        </>
      )}
      <ErrorText error={error ?? action.error} />
    </Card>
  )
}

function AcquireForm() {
  const { dispatch } = useStore()
  const [address, setAddress] = useState('')
  const [steal, setSteal] = useState(false)
  const [conflict, setConflict] = useState<number | null>(null)
  const { busy, error, setError, run } = useAction()

  const acquire = (addr: number, takeOver: boolean) =>
    run(async () => {
      setConflict(null)
      try {
        dispatch({ type: 'throttle', throttle: await api.acquire(addr, takeOver) })
        setAddress('')
      } catch (e) {
        if (e instanceof ApiError && e.status === 409 && !takeOver) {
          setConflict(addr)
          return
        }
        throw e
      }
    })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const n = Number(address)
    if (!Number.isInteger(n) || n < 1 || n > 9999) {
      setError('Enter a loco address from 1 to 9999')
      return
    }
    acquire(n, steal)
  }

  return (
    <>
      <form className={styles.acquire} onSubmit={submit}>
        <Field label="Loco address" className={styles.address}>
          <Input
            inputMode="numeric"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="e.g. 3"
          />
        </Field>
        <Button type="submit" disabled={busy || !address}>
          {busy ? 'Acquiring…' : 'Acquire'}
        </Button>
        <Checkbox label="Take over if in use" checked={steal} onChange={setSteal} />
      </form>
      {conflict != null && (
        <Alert
          variant="warning"
          title={`Loco ${conflict} is being driven by another throttle`}
          action={
            <>
              <Button size="sm" variant="outline" onClick={() => acquire(conflict, true)} disabled={busy}>
                Take over
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setConflict(null)}>
                Cancel
              </Button>
            </>
          }
        >
          Taking over stops the other throttle from controlling it.
        </Alert>
      )}
      <ErrorText error={error} />
    </>
  )
}

function OtherLocos() {
  const { slots, throttles, dispatch } = useStore()
  const { busy, error, run } = useAction()
  const locos = Object.values(slots)
    .filter((s) => (s.state === 'in_use' || s.state === 'common') && !throttles[s.address] && !s.kind)
    .sort((a, b) => a.address - b.address)

  return (
    <Section
      title="Locos on the layout"
      description="Slots the command station reports as in use or available."
      actions={
        <Button
          size="sm"
          variant="outline"
          icon="refresh"
          disabled={busy}
          onClick={() => run(() => api.refreshSlots())}
        >
          Scan slots
        </Button>
      }
    >
      {locos.length === 0 ? (
        <Empty>No other locos known yet. Scan slots to ask the command station.</Empty>
      ) : (
        <Card size="sm">
          <div className={styles.locos}>
            {locos.map((s) => {
              // In use and not held by this gateway (a stale ID of ours in the slot doesn't make it ours).
              const elsewhere = s.state === 'in_use'
              return (
                <div key={s.slot} className={styles.loco}>
                  <span className={styles.locoAddress}>{s.address}</span>
                  <span className={styles.locoDetail}>
                    Slot {s.slot} · speed {s.speed <= 1 ? 0 : s.speed - 1} · {s.direction}
                  </span>
                  {elsewhere ? (
                    <Badge variant="warning">Driven elsewhere</Badge>
                  ) : (
                    <Badge variant="outline">{s.state}</Badge>
                  )}
                  <Button
                    size="sm"
                    variant={elsewhere ? 'outline' : 'secondary'}
                    disabled={busy}
                    onClick={() =>
                      run(async () => dispatch({ type: 'throttle', throttle: await api.acquire(s.address, elsewhere) }))
                    }
                  >
                    {elsewhere ? 'Take over' : 'Drive'}
                  </Button>
                </div>
              )
            })}
          </div>
        </Card>
      )}
      <ErrorText error={error} />
    </Section>
  )
}

export function ThrottlesView() {
  const { throttles } = useStore()
  const list = Object.values(throttles).sort((a, b) => a.address - b.address)

  return (
    <div className={page.page}>
      <Section title="Throttles" description="Locos this gateway is driving. Up to 8 at once.">
        <AcquireForm />
        {list.length === 0 ? (
          <Empty>No locos under control. Enter an address above, or pick one below.</Empty>
        ) : (
          <div className={page.grid}>
            {list.map((t) => (
              <ThrottleCard key={t.address} throttle={t} />
            ))}
          </div>
        )}
      </Section>
      <OtherLocos />
    </div>
  )
}
