import type { TrainConfig, TrainStatus } from '@loconet-gateway/api'

import useTrain from '../../hooks/useTrain'
import announcement from '../../utils/announcement'
import boardMessage from '../../utils/boardMessage'
import boardRows from '../../utils/boardRows'
import nowLine from '../../utils/nowLine'
import splitTimetable from '../../utils/splitTimetable'
import DepartureRow from '../DepartureRow'
import StationClock from '../StationClock'
import './departureBoard.css'

export interface DepartureBoardProps {
  train: TrainStatus
  config: TrainConfig
}

const ROWS = 3

/**
 * The station's departure board, in the style of a Victorian terminus: the station clock, the
 * trip under way, the departures to come with their times on split-flap tiles, and a line from
 * the station master. Every line keeps its place, so the board never changes height.
 */
export default function DepartureBoard({ train, config }: DepartureBoardProps) {
  const trainAt = useTrain((state) => state.trainAt)
  const { underWay, departures } = splitTimetable(train)
  const rows = boardRows(departures.slice(0, ROWS), config, trainAt)
  const call = announcement(train, config)

  return (
    <section className="departure-board" aria-label="Departures">
      <header className="departure-board-head">
        <h2>Departures</h2>
        <StationClock />
      </header>
      <p className="departure-board-now" aria-live="polite">
        {underWay
          ? nowLine(underWay, config, trainAt)
          : boardMessage(train, config)}
      </p>
      <div className="departure-board-columns" aria-hidden>
        <span>Departs</span>
        <span>To</span>
        <span>Arrives</span>
      </div>
      <ol className="departure-board-rows">
        {Array.from({ length: ROWS }, (_, index) => (
          <DepartureRow
            key={rows[index]?.key ?? index}
            row={rows[index] ?? null}
          />
        ))}
      </ol>
      <p className="departure-board-call">{call}</p>
    </section>
  )
}
