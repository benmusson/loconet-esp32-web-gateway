/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainConfig, TrainStatus } from '@loconet-web-gateway/api'
import { ErrorText, zoneName } from '@loconet-web-gateway/common'
import { Button, Icon, useAsyncAction } from '@loconet-web-gateway/ui'

import useTrain from '../../../../hooks/useTrain'
import {
  finishTimetable,
  startTimetable,
  stopTrain,
  turnPowerOn,
} from '../../../../store'
import finishStation from '../../../../utils/finishStation'
import isPowered from '../../../../utils/isPowered'
import './mainAction.css'

export interface MainActionProps {
  train: TrainStatus
  config: TrainConfig
}

type Mode = 'start' | 'finish' | 'finishing' | 'retry' | 'power'

function actionMode(train: TrainStatus, powerOff: boolean): Mode {
  if (train.state === 'stalled') return 'retry'
  if (powerOff) return 'power'
  if (train.mode !== 'timetable' || train.state === 'stopped') return 'start'
  return train.finishing ? 'finishing' : 'finish'
}

/**
 * The one obvious thing to do now, as one big button: turn the track power on, start the train,
 * finish at the next station or keep going, or try again or stop after a stall. A Stop button
 * sits beside it while the train runs.
 */
export default function MainAction({ train, config }: MainActionProps) {
  const { busy, error, run } = useAsyncAction()
  const power = useTrain((state) => state.power.state)
  const powerOff = !isPowered(power)
  const mode = actionMode(train, powerOff)
  const station = finishStation(config, train)
  const parkAt = station === null ? null : zoneName(config.zones, station)
  const canStopNow =
    mode === 'finish' ||
    mode === 'finishing' ||
    (train.mode === 'manual' && train.speed > 0)

  return (
    <div className="main-action" data-mode={mode}>
      <div className="main-action-row">
        {mode === 'start' && (
          <Button
            className="main-action-button"
            variant="primary"
            size="lg"
            disabled={busy}
            onClick={() => run(startTimetable)}
          >
            <Icon name="sparkles" size={22} />
            Start the train
          </Button>
        )}
        {mode === 'power' && (
          <Button
            className="main-action-button"
            variant="primary"
            size="lg"
            disabled={busy}
            onClick={() => run(turnPowerOn)}
          >
            <Icon name="power" size={22} />
            Turn the power on
          </Button>
        )}
        {mode === 'retry' && (
          <>
            <Button
              className="main-action-button"
              variant="primary"
              size="lg"
              disabled={busy}
              onClick={() => run(powerOff ? turnPowerOn : startTimetable)}
            >
              <Icon name={powerOff ? 'power' : 'refresh'} size={22} />
              {powerOff ? 'Power on' : 'Try again'}
            </Button>
            <Button
              className="main-action-side"
              variant="secondary"
              size="lg"
              disabled={busy}
              onClick={() => run(stopTrain)}
            >
              Stop the train
            </Button>
          </>
        )}
        {mode === 'finish' && (
          <Button
            className="main-action-button"
            variant="secondary"
            size="lg"
            disabled={busy}
            onClick={() => run(finishTimetable)}
          >
            <Icon name="flag" size={22} />
            {parkAt ? `Finish at ${parkAt}` : 'Finish at the next station'}
          </Button>
        )}
        {mode === 'finishing' && (
          <Button
            className="main-action-button"
            variant="secondary"
            size="lg"
            disabled={busy}
            onClick={() => run(startTimetable)}
          >
            <Icon name="refresh" size={22} />
            Keep going
          </Button>
        )}
        {canStopNow && mode !== 'retry' && (
          <Button
            className="main-action-stop"
            variant="secondary"
            size="lg"
            disabled={busy}
            onClick={() => run(stopTrain)}
          >
            <Icon name="square" size={18} />
            Stop
          </Button>
        )}
      </div>
      <ErrorText error={error} />
    </div>
  )
}
