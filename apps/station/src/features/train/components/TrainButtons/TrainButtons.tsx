/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainStatus } from '@loconet-web-gateway/api'
import { Button } from '@loconet-web-gateway/ui'

import StationIcon from '../../../../components/StationIcon'
import trainActions from '../../../../utils/trainActions'
import type { TrainDriver } from '../../hooks/useTrainDriver'

export interface TrainButtonsProps {
  train: TrainStatus
  driver: TrainDriver
  compact?: boolean
}

/**
 * The train buttons that fit its state: Start when stopped or stalled, Finish and Stop while the
 * timetable runs, Stop alone while it finishes or is driven by hand. After a power cut the problem
 * notice offers Restart next to Turn on instead.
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
      {actions.start && train.problem !== 'power_off' && (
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
              : 'Start the timetable'}
        </Button>
      )}
      {actions.finish && (
        <Button size={size} disabled={driver.busy} onClick={driver.finish}>
          <StationIcon name="flag" size={compact ? 14 : 16} />
          {compact ? 'Finish' : 'Finish at next station'}
        </Button>
      )}
      {actions.stop && (
        <Button
          size={size}
          variant="danger"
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
