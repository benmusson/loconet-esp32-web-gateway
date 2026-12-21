/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { BoardRow } from '../../utils/boardRows'
import DepartureRow from '../DepartureRow'
import StationClock from '../StationClock'
import './departureBoard.css'

export interface DepartureBoardFaceProps {
  now: string | null
  rows: BoardRow[]
  call: string | null
  waiting?: boolean
}

const ROWS = 3

/**
 * What the departure board shows: the station clock, a line about the trip under way, three
 * departure rows (blank where there are fewer) and a line from the station master. While
 * `waiting` for the train it is hidden from screen readers.
 */
export default function DepartureBoardFace({
  now,
  rows,
  call,
  waiting = false,
}: DepartureBoardFaceProps) {
  return (
    <section
      className="departure-board"
      aria-label={waiting ? undefined : 'Departures'}
      aria-hidden={waiting || undefined}
    >
      <header className="departure-board-head">
        <h2>Departures</h2>
        <StationClock />
      </header>
      <p
        className="departure-board-now"
        aria-live={waiting ? undefined : 'polite'}
      >
        {now}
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
