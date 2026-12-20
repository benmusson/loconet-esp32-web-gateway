import { Alert, Button, Icon, useAsyncAction } from '@esp32-web/ui'
import type { TrainConfig } from '@loconet-gateway/api'
import { ErrorText, gatewayNow } from '@loconet-gateway/common'
import { useEffect, useState } from 'react'

import useTrain from '../../hooks/useTrain'
import { driveTrain, trainStore } from '../../store'
import lapProgress from '../../utils/lapProgress'
import missingZones from '../../utils/missingZones'
import numberedZones from '../../utils/numberedZones'
import './testLap.css'

export interface TestLapProps {
  config: TrainConfig
  beforeStart?: () => Promise<void>
}

/**
 * A test lap: drives the train once round, forward at regular speed, and ticks each stop as its track spot
 * answers, then stops. Stops that stay silent are listed with what to check.
 */
export default function TestLap({ config, beforeStart }: TestLapProps) {
  const sensors = useTrain((state) => state.sensors)
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [stopped, setStopped] = useState(false)
  const { busy, error, run } = useAsyncAction()
  const progress =
    startedAt === null
      ? config.zones.map(() => false)
      : lapProgress(config.zones, sensors, startedAt)
  const answered = progress.filter(Boolean).length
  const done = startedAt !== null && answered === config.zones.length
  const silent = stopped && !done ? missingZones(config.zones, progress) : []

  useEffect(() => {
    if (done) run(() => driveTrain({ speed: 0 }))
  }, [done, run])

  const start = () =>
    run(async () => {
      await beforeStart?.()
      setStopped(false)
      setStartedAt(gatewayNow(trainStore.getState().clockOffset) ?? 0)
      const lights =
        config.lights_function === null
          ? undefined
          : { [String(config.lights_function)]: true }
      await driveTrain({
        speed: config.timetable.regular_speed,
        direction: 'forward',
        functions: lights,
      })
    })

  const stop = () =>
    run(async () => {
      await driveTrain({ speed: 0 })
      setStopped(true)
    })

  return (
    <div className="test-lap">
      <ol className="test-lap-list">
        {numberedZones(config.zones).map(({ zone, number }) => (
          <li key={number} data-answered={progress[number - 1] || undefined}>
            <span className="test-lap-mark" aria-hidden>
              {progress[number - 1] ? <Icon name="check" size={16} /> : number}
            </span>
            <span className="test-lap-name">{zone.name}</span>
            <span className="test-lap-sensor">spot {zone.sensor}</span>
            <span className="visually-hidden">
              {progress[number - 1] ? 'answered' : 'not yet'}
            </span>
          </li>
        ))}
      </ol>
      {startedAt !== null && !done && !stopped && (
        <p className="test-lap-progress" role="status">
          Testing… {answered} of {config.zones.length}
        </p>
      )}
      {done && (
        <Alert tone="success" title="Every track spot answered">
          The train has stopped. All set for the trains.
        </Alert>
      )}
      {silent.length > 0 && (
        <Alert
          tone="warning"
          title={`No answer from ${silent.map((zone) => zone.name).join(', ')}`}
        >
          Check that the train went all the way round, that the detector is
          wired up, and that its sensor address in Settings matches.
        </Alert>
      )}
      <div className="test-lap-actions">
        <Button
          size="lg"
          variant="primary"
          icon="play"
          disabled={busy || (startedAt !== null && !done && !stopped)}
          onClick={start}
        >
          {startedAt === null ? 'Start test lap' : 'Run it again'}
        </Button>
        <Button
          size="lg"
          icon="square"
          disabled={busy || startedAt === null || done || stopped}
          onClick={stop}
        >
          Stop
        </Button>
      </div>
      <ErrorText error={error} />
    </div>
  )
}
