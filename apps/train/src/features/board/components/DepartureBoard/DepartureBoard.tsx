/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig, TrainStatus } from '@loconet-web-gateway/api'

import useTrain from '../../../../hooks/useTrain'
import isTimetableRunning from '../../../../utils/isTimetableRunning'
import announcement from '../../utils/announcement'
import boardMessage from '../../utils/boardMessage'
import boardRows from '../../utils/boardRows'
import nowLine from '../../utils/nowLine'
import splitTimetable from '../../utils/splitTimetable'
import DepartureBoardFace from '../DepartureBoardFace'

export interface DepartureBoardProps {
  train: TrainStatus
  config: TrainConfig
}

/**
 * The station's departure board, in the style of a Victorian terminus: the station clock, the
 * trip under way, the departures to come with their times on split-flap tiles, and a line from
 * the station master. Every line keeps its place, so the board never changes height.
 */
export default function DepartureBoard({ train, config }: DepartureBoardProps) {
  const trainAt = useTrain((state) => state.trainAt)
  const { underWay, departures } = splitTimetable(train)
  return (
    <DepartureBoardFace
      now={
        underWay
          ? nowLine(underWay, config, trainAt)
          : boardMessage(train, config)
      }
      rows={boardRows(departures, config, trainAt)}
      call={announcement(train, config)}
      emptyNote={
        isTimetableRunning(train)
          ? 'No more departures tonight.'
          : 'Times show here once the train starts.'
      }
    />
  )
}
