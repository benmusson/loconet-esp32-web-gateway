import { Button, Card, Field, ToggleGroup, useAsyncAction } from '@esp32-web/ui'
import { ErrorText } from '@loconet-gateway/common'

import NumberField from '../../components/NumberField'
import useTrain from '../../hooks/useTrain'
import { turnPowerOn } from '../../store'
import runningPace, {
  paceSpeed,
  type RunningPace,
} from '../../utils/runningPace'
import type { SetupStepProps } from './setupStep'
import TrackPicture from './TrackPicture'
import TrainSpotted from './TrainSpotted'

const PACES: { value: RunningPace; label: string }[] = [
  { value: 'slow', label: 'Slow' },
  { value: 'medium', label: 'Medium' },
  { value: 'fast', label: 'Fast' },
]

/**
 * Setup step 2: put the train on the track and switch the track power on. A picture shows how,
 * and the step says where it can see the train. The train number and speed are under Advanced.
 */
export default function SetupTrack({
  config,
  errors,
  onChange,
}: SetupStepProps) {
  const power = useTrain((state) => state.power.state)
  const { busy, error, run } = useAsyncAction()
  return (
    <>
      <p className="setup-intro">
        Set the train on the rails anywhere on the loop, with its lights facing
        the way it should go.
      </p>
      <TrackPicture />
      <Card>
        {power === 'on' ? (
          <p className="setup-ok">The track power is on.</p>
        ) : (
          <div className="setup-row">
            <p className="setup-warn">The track power is off.</p>
            <Button
              variant="primary"
              icon="power"
              disabled={busy}
              onClick={() => run(turnPowerOn)}
            >
              Turn it on
            </Button>
          </div>
        )}
        <TrainSpotted config={config} />
        <details className="setup-advanced">
          <summary>Advanced</summary>
          <div className="setup-advanced-fields">
            <NumberField
              label="Train number"
              hint="The address set in the train."
              value={config.address}
              min={0}
              max={9999}
              error={errors.address}
              onValueChange={(address) => onChange({ ...config, address })}
            />
            <Field label="Running speed" error={errors.cruise_speed}>
              <ToggleGroup
                aria-label="Running speed"
                value={runningPace(config.cruise_speed, config.speed_limit)}
                items={PACES}
                onValueChange={(pace) =>
                  onChange({
                    ...config,
                    cruise_speed: paceSpeed(pace, config.speed_limit),
                  })
                }
              />
            </Field>
          </div>
        </details>
        <ErrorText error={error} />
      </Card>
    </>
  )
}
