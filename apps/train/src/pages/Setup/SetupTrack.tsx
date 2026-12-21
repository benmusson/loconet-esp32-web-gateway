/* SPDX-License-Identifier: GPL-3.0-or-later */

import { ErrorText } from '@loconet-web-gateway/common'
import {
  Button,
  Card,
  Field,
  ToggleGroup,
  useAsyncAction,
} from '@loconet-web-gateway/ui'

import NumberField from '../../components/NumberField'
import speedLevel, {
  type SpeedLevel,
  timetableSpeeds,
} from '../../features/setup/utils/timetableSpeeds'
import useTrain from '../../hooks/useTrain'
import { turnPowerOn } from '../../store'
import { RANGES } from '../../utils/configLimits'
import type { SetupStepProps } from './setupStep'
import TrackPicture from './TrackPicture'
import TrainSpotted from './TrainSpotted'

const LEVELS: { value: SpeedLevel; label: string }[] = [
  { value: 'slow', label: 'Slow' },
  { value: 'medium', label: 'Medium' },
  { value: 'fast', label: 'Fast' },
]

/**
 * Setup step 2: put the train on the track and switch the track power on. A picture shows how,
 * and the step says where it can see the train. The train number and speeds are under Advanced.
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
        the way it goes forward.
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
              {...RANGES.address}
              error={errors.address}
              onValueChange={(address) => onChange({ ...config, address })}
            />
            <Field
              label="Speeds"
              hint="Leisurely, regular and express trips all go up or down together."
              error={errors['timetable.regular_speed']}
            >
              <ToggleGroup
                aria-label="Speeds"
                value={speedLevel(
                  config.timetable.regular_speed,
                  config.speed_limit
                )}
                items={LEVELS}
                onValueChange={(level) =>
                  onChange({
                    ...config,
                    timetable: {
                      ...config.timetable,
                      ...timetableSpeeds(level, config.speed_limit),
                    },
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
