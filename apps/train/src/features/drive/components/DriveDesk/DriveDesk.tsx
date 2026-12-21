/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig, TrainStatus } from '@loconet-web-gateway/api'
import { ErrorText, trainButtons } from '@loconet-web-gateway/common'
import { Button, Icon } from '@loconet-web-gateway/ui'

import type { Driving } from '../../hooks/useDriving'
import DirectionSwitch from '../DirectionSwitch'
import FunctionKeys from '../FunctionKeys'
import ThrottleLever from '../ThrottleLever'
import './driveDesk.css'

export interface DriveDeskProps {
  train: TrainStatus
  config: TrainConfig
  driving: Driving
}

function hint(driving: Driving): string {
  if (driving.paused) {
    return 'The timetable is paused while you drive. Start the train to carry on.'
  }
  if (driving.speed > 0) return 'Stop the train to change direction.'
  return 'Driving by hand pauses the timetable.'
}

function Waiting({ driving }: { driving: Driving }) {
  const power = !driving.powered && !driving.locked
  return (
    <div className="drive-waiting">
      <p className="drive-note">
        {power
          ? 'The track power is off.'
          : 'The timetable is running. Take over to drive the train yourself.'}
      </p>
      <Button
        variant="primary"
        size="lg"
        block
        onClick={power ? driving.powerOn : driving.takeOver}
      >
        {power ? 'Turn the power on' : 'Take over'}
      </Button>
    </div>
  )
}

/**
 * The control stand: the reverser along the top, the throttle lever, the train's keys and a big
 * Stop. While the timetable runs, or the power is off, the lever and the reverser wait behind
 * one clear button; the keys and Stop always work.
 */
export default function DriveDesk({ train, config, driving }: DriveDeskProps) {
  const waiting = driving.locked || !driving.powered
  return (
    <section className="drive-desk" aria-label="Driving controls">
      {waiting ? (
        <Waiting driving={driving} />
      ) : (
        <>
          <DirectionSwitch
            direction={train.direction}
            disabled={driving.turning || driving.speed > 0}
            onChange={driving.turn}
          />
          <p className="drive-note">{hint(driving)}</p>
        </>
      )}
      <div className="drive-desk-main">
        <ThrottleLever
          speed={driving.speed}
          limit={driving.limit}
          disabled={waiting}
          onSpeedChange={driving.setSpeed}
          onDragStart={driving.startDrag}
          onDragEnd={driving.endDrag}
        />
        <div className="drive-desk-side">
          <FunctionKeys train={train} buttons={trainButtons(config)} round />
          <Button
            className="drive-stop"
            variant="primary"
            size="lg"
            block
            disabled={!driving.canStop}
            onClick={driving.stop}
          >
            <Icon name="square" size={18} />
            Stop
          </Button>
        </div>
      </div>
      <ErrorText error={driving.error} />
    </section>
  )
}
