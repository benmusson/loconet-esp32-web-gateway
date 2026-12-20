import { Button } from '@esp32-web/ui'
import type { TrainStatus } from '@loconet-gateway/api'

import StationIcon from '../../components/StationIcon'
import type { TrainDriver } from '../../hooks/useTrainDriver'
import trainActions from '../../utils/trainActions'

export interface TrainButtonsProps {
  train: TrainStatus
  driver: TrainDriver
  compact?: boolean
}

/**
 * The train buttons that fit its state: Start when stopped or stalled, Park and Stop while attract
 * mode runs, Stop alone while it parks or is driven by hand.
 */
export default function TrainButtons({
  train,
  driver,
  compact,
}: TrainButtonsProps) {
  const actions = trainActions(train)
  const size = compact ? 'sm' : 'md'
  return (
    <>
      {actions.start && (
        <Button
          size={size}
          variant="primary"
          icon="play"
          disabled={driver.busy}
          onClick={driver.start}
        >
          {train.state === 'stalled'
            ? 'Restart'
            : compact
              ? 'Start'
              : 'Start attract mode'}
        </Button>
      )}
      {actions.park && (
        <Button size={size} disabled={driver.busy} onClick={driver.finish}>
          <StationIcon name="flag" size={compact ? 14 : 16} />
          {compact ? 'Park' : 'Park at next station'}
        </Button>
      )}
      {actions.stop && (
        <Button
          size={size}
          variant={actions.start ? 'outline' : 'primary'}
          icon="square"
          disabled={driver.busy}
          onClick={driver.stop}
        >
          {train.finishing ? 'Stop now' : 'Stop'}
        </Button>
      )}
    </>
  )
}
