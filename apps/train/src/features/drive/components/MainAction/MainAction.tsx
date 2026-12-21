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
 * The one obvious thing to do now: turn the track power on, start the trains, finish gracefully
 * at the next station (or keep going), or try again or stop after a stall, with a smaller
 * "Stop now" while the train runs.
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
      {mode === 'start' && (
        <Button
          className="main-action-button"
          variant="primary"
          size="lg"
          block
          disabled={busy}
          onClick={() => run(startTimetable)}
        >
          <Icon name="sparkles" size={24} />
          Start the trains
        </Button>
      )}
      {mode === 'power' && (
        <Button
          className="main-action-button"
          variant="primary"
          size="lg"
          block
          disabled={busy}
          onClick={() => run(turnPowerOn)}
        >
          <Icon name="power" size={24} />
          Turn the power on
        </Button>
      )}
      {mode === 'retry' && (
        <div className="main-action-pair">
          {powerOff ? (
            <Button
              className="main-action-button"
              variant="primary"
              size="lg"
              disabled={busy}
              onClick={() => run(turnPowerOn)}
            >
              <Icon name="power" size={24} />
              Power on
            </Button>
          ) : (
            <Button
              className="main-action-button"
              variant="primary"
              size="lg"
              disabled={busy}
              onClick={() => run(startTimetable)}
            >
              <Icon name="refresh" size={24} />
              Try again
            </Button>
          )}
          <Button
            className="main-action-quit"
            variant="outline"
            size="lg"
            disabled={busy}
            onClick={() => run(stopTrain)}
          >
            <Icon name="octagonX" size={24} />
            Stop the trains
          </Button>
        </div>
      )}
      {mode === 'finish' && (
        <Button
          className="main-action-button"
          size="lg"
          block
          disabled={busy}
          onClick={() => run(finishTimetable)}
        >
          <Icon name="flag" size={24} />
          {parkAt ? `Finish at ${parkAt}` : 'Finish at the next station'}
        </Button>
      )}
      {mode === 'finishing' && (
        <div className="main-action-note" role="status">
          <Icon name="flag" size={20} />
          <span>
            {parkAt ? `Last stop ${parkAt}` : 'Last stop next station'}
          </span>
          <Button
            className="main-action-keep"
            variant="ghost"
            disabled={busy}
            onClick={() => run(startTimetable)}
          >
            Keep going
          </Button>
        </div>
      )}
      <Button
        className="main-action-stop"
        variant="ghost"
        icon="octagonX"
        disabled={busy || !canStopNow}
        data-idle={canStopNow ? undefined : true}
        aria-hidden={canStopNow ? undefined : true}
        tabIndex={canStopNow ? undefined : -1}
        onClick={() => run(stopTrain)}
      >
        Stop now
      </Button>
      <ErrorText error={error} />
    </div>
  )
}
