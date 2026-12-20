import { Alert, Button, Card, Icon, useAsyncAction } from '@esp32-web/ui'
import { ErrorText, gatewayNow } from '@loconet-gateway/common'
import { useEffect, useState } from 'react'

import useTrain from '../../hooks/useTrain'
import { driveTrain, saveSettings, trainStore } from '../../store'
import lapProgress from '../../utils/lapProgress'
import numberedZones from '../../utils/numberedZones'
import type { SetupStepProps } from './SetupZones'

/**
 * Setup step 3: save the zones, drive the train once round by hand and tick off each zone as its
 * sensor reports, so wrong addresses show up before the show.
 */
export default function SetupTestLap({ config }: SetupStepProps) {
  const sensors = useTrain((state) => state.sensors)
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const { busy, error, run } = useAsyncAction()
  const progress =
    startedAt === null
      ? config.zones.map(() => false)
      : lapProgress(config.zones, sensors, startedAt)
  const done = startedAt !== null && progress.every(Boolean)

  useEffect(() => {
    if (done) run(() => driveTrain({ speed: 0 }))
  }, [done, run])

  const start = () =>
    run(async () => {
      await saveSettings(config)
      setStartedAt(gatewayNow(trainStore.getState().clockOffset) ?? 0)
      const lights =
        config.lights_function === null
          ? undefined
          : { [String(config.lights_function)]: true }
      await driveTrain({ speed: config.cruise_speed, functions: lights })
    })

  return (
    <>
      <p className="setup-intro">
        This saves your zones and drives the train once round at cruise speed.
        Each zone is ticked when its sensor reports the train.
      </p>
      <Card>
        <ol className="setup-lap">
          {numberedZones(config.zones).map(({ zone, number }) => (
            <li key={number} data-passed={progress[number - 1] || undefined}>
              <span className="setup-lap-mark" aria-hidden>
                {progress[number - 1] && <Icon name="check" size={16} />}
              </span>
              {zone.name}
              <span className="visually-hidden">
                {progress[number - 1] ? ', reported' : ', waiting'}
              </span>
            </li>
          ))}
        </ol>
        <div className="setup-row">
          <Button
            size="lg"
            variant="primary"
            icon="play"
            disabled={busy}
            onClick={start}
          >
            {startedAt === null ? 'Save and start test lap' : 'Start again'}
          </Button>
          <Button
            size="lg"
            icon="square"
            disabled={busy || startedAt === null}
            onClick={() => run(() => driveTrain({ speed: 0 }))}
          >
            Stop
          </Button>
        </div>
        {done && (
          <Alert tone="success" title="Every zone reported">
            The train has stopped. Continue to finish.
          </Alert>
        )}
        <ErrorText error={error} />
      </Card>
    </>
  )
}
