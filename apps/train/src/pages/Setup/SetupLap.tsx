import { Alert, Button, Card, Icon, useAsyncAction } from '@esp32-web/ui'
import { ErrorText, gatewayNow } from '@loconet-gateway/common'
import { useEffect, useState } from 'react'

import useTrain from '../../hooks/useTrain'
import { driveTrain, saveSettings, trainStore } from '../../store'
import learnedLapComplete from '../../utils/learnedLapComplete'
import learnSpots from '../../utils/learnSpots'
import type { SetupStepProps } from './setupStep'

/**
 * Setup step 3: drive one lap and learn the track spots in the order the train passes them, so
 * nobody has to type their numbers.
 */
export default function SetupLap({
  config,
  learned,
  onLearned,
}: SetupStepProps) {
  const seen = useTrain((state) => state.spotsSeen)
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [finished, setFinished] = useState(false)
  const { busy, error, run } = useAsyncAction()
  const driving = startedAt !== null && !finished

  useEffect(() => {
    if (!driving || startedAt === null) return
    const next = learnSpots(seen, startedAt)
    if (next.length !== learned.length) onLearned(next)
    if (learnedLapComplete(next, seen)) {
      setFinished(true)
      run(() => driveTrain({ speed: 0 }))
    }
  }, [driving, startedAt, seen, learned, onLearned, run])

  const start = () =>
    run(async () => {
      await saveSettings(config)
      onLearned([])
      setFinished(false)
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
      setFinished(true)
    })

  return (
    <>
      <p className="setup-intro">
        The train drives forward once round the loop. Each place where the
        layout can see the train is a track spot; they are added below as the
        train passes them.
      </p>
      <Card>
        <ol className="setup-spots" aria-live="polite">
          {learned.map((spot, index) => (
            <li key={spot.address}>
              <span className="setup-spot-mark" aria-hidden>
                <Icon name="check" size={16} />
              </span>
              Zone {index + 1}
              <span className="muted">track spot {spot.address}</span>
            </li>
          ))}
          {driving && (
            <li className="setup-spot-waiting">
              <span className="setup-spot-mark" aria-hidden />
              Watching for the next spot…
            </li>
          )}
        </ol>
        {finished && learned.length > 1 && (
          <Alert tone="success" title={`Found ${learned.length} track spots`}>
            The train has stopped. Continue to name them and pick the stations.
          </Alert>
        )}
        <div className="setup-row">
          <Button
            size="lg"
            variant="primary"
            icon="play"
            disabled={busy || driving}
            onClick={start}
          >
            {startedAt === null ? 'Start the learning lap' : 'Learn it again'}
          </Button>
          <Button
            size="lg"
            icon="square"
            disabled={busy || !driving}
            onClick={stop}
          >
            Stop
          </Button>
        </div>
        <ErrorText error={error} />
      </Card>
    </>
  )
}
