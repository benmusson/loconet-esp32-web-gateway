/* SPDX-License-Identifier: GPL-3.0-or-later */
import { ErrorText } from '@loconet-web-gateway/common'
import {
  ActionRow,
  Button,
  FieldRow,
  List,
  StatusRow,
  ToggleGroup,
} from '@loconet-web-gateway/ui'
import { useState } from 'react'

import RowIcon from '../../components/RowIcon'
import StepperRow from '../../components/StepperRow'
import speedLevel, {
  type SpeedLevel,
  timetableSpeeds,
} from '../../features/setup/utils/timetableSpeeds'
import useTrain from '../../hooks/useTrain'
import useTrainCommand from '../../hooks/useTrainCommand'
import rangeAt from '../../utils/rangeAt'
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
  const command = useTrainCommand()
  const [advanced, setAdvanced] = useState(
    Boolean(errors.address || errors['timetable.regular_speed'])
  )
  const on = power === 'on'
  return (
    <>
      <p className="setup-lead">
        Set the train on the rails anywhere on the loop, with its lights facing
        the way it goes forward.
      </p>
      <TrackPicture />
      <List>
        <StatusRow
          leading={<RowIcon name="power" />}
          label="Track power"
          value={
            <span className="setup-state" data-ok={on || undefined}>
              {on ? 'On' : 'Off'}
            </span>
          }
        >
          {!on && (
            <Button
              variant="primary"
              size="sm"
              disabled={command.isPending}
              onClick={() => command.mutate('power')}
            >
              Turn it on
            </Button>
          )}
        </StatusRow>
        <TrainSpotted config={config} />
      </List>
      <ErrorText error={command.error} />
      <List
        footer={
          advanced
            ? 'The train number is the address set in the train. Leisurely, regular and express trips all go up or down together.'
            : undefined
        }
      >
        <ActionRow
          label="Advanced"
          expanded={advanced}
          onClick={() => setAdvanced(!advanced)}
        />
        {advanced && (
          <>
            <StepperRow
              label="Train number"
              value={config.train.address}
              range={rangeAt('train.address')}
              error={errors['train.address']}
              onValueChange={(address) =>
                onChange({ ...config, train: { ...config.train, address } })
              }
            />
            <FieldRow
              group
              label="Speeds"
              error={errors['timetable.regular_speed']}
            >
              <ToggleGroup
                aria-label="Speeds"
                value={speedLevel(
                  config.timetable.regular_speed,
                  config.train.speed_limit
                )}
                items={LEVELS}
                onValueChange={(level) =>
                  onChange({
                    ...config,
                    timetable: {
                      ...config.timetable,
                      ...timetableSpeeds(level, config.train.speed_limit),
                    },
                  })
                }
              />
            </FieldRow>
          </>
        )}
      </List>
    </>
  )
}
