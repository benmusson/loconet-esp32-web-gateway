import { Button, Icon, useAsyncAction } from '@esp32-web/ui'
import type { TrainConfig, TrainStatus } from '@loconet-gateway/api'
import { ErrorText } from '@loconet-gateway/common'

import useTrain from '../../hooks/useTrain'
import { finishShow, startShow, stopTrain, turnPowerOn } from '../../store'
import parkingStation from '../../utils/parkingStation'
import zoneName from '../../utils/zoneName'
import './mainAction.css'

export interface MainActionProps {
  train: TrainStatus
  config: TrainConfig
}

type Mode = 'start' | 'finish' | 'finishing' | 'retry' | 'power'

function actionMode(train: TrainStatus, powerOff: boolean): Mode {
  if (train.state === 'stalled') return 'retry'
  if (powerOff) return 'power'
  if (train.mode !== 'attract' || train.state === 'stopped') return 'start'
  return train.finishing ? 'finishing' : 'finish'
}

/**
 * The one obvious thing to do now: turn the track power on, start the show, finish it gracefully
 * at the next station (or keep going), or try again or stop after a stall, with a smaller
 * "Stop now" while the train runs.
 */
export default function MainAction({ train, config }: MainActionProps) {
  const { busy, error, run } = useAsyncAction()
  const power = useTrain((state) => state.power.state)
  const powerOff = power === 'off' || power === 'emergency_stop'
  const mode = actionMode(train, powerOff)
  const station = parkingStation(config, train)
  const parkAt = station === null ? null : zoneName(config, station)
  const canStopNow =
    mode === 'finish' ||
    mode === 'finishing' ||
    (train.mode === 'manual' && train.speed > 0)
  const keepsStopRoom = canStopNow || train.mode === 'manual'

  return (
    <div className="main-action" data-mode={mode}>
      {mode === 'start' && (
        <Button
          className="main-action-button"
          variant="primary"
          size="lg"
          block
          disabled={busy}
          onClick={() => run(startShow)}
        >
          <Icon name="sparkles" size={24} />
          Start the show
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
      {mode === 'retry' && powerOff && (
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
          <Button
            className="main-action-button"
            variant={powerOff ? 'secondary' : 'primary'}
            size="lg"
            disabled={busy || powerOff}
            onClick={() => run(startShow)}
          >
            <Icon name="refresh" size={24} />
            Try again
          </Button>
          <Button
            className="main-action-quit"
            variant="outline"
            size="lg"
            disabled={busy}
            onClick={() => run(stopTrain)}
          >
            <Icon name="octagonX" size={24} />
            Stop the show
          </Button>
        </div>
      )}
      {mode === 'finish' && (
        <Button
          className="main-action-button"
          size="lg"
          block
          disabled={busy}
          onClick={() => run(finishShow)}
        >
          <Icon name="flag" size={24} />
          {parkAt ? `Finish at ${parkAt}` : 'Finish the show'}
        </Button>
      )}
      {mode === 'finishing' && (
        <div className="main-action-note" role="status">
          <Icon name="flag" size={20} />
          <span>{parkAt ? `Parking at ${parkAt}` : 'Finishing the show'}</span>
          <Button
            className="main-action-keep"
            variant="ghost"
            disabled={busy}
            onClick={() => run(startShow)}
          >
            Keep going
          </Button>
        </div>
      )}
      {keepsStopRoom && (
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
      )}
      <ErrorText error={error} />
    </div>
  )
}
