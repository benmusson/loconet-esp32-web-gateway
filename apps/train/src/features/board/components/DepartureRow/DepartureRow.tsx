/* SPDX-License-Identifier: GPL-3.0-or-later */

import SplitFlap from '../../../../components/SplitFlap'
import type { BoardRow } from '../../utils/boardRows'

const NO_TIME = '--:--'

/**
 * One departure on the board: the time on split-flap tiles, the destination with the kind of
 * trip beneath it, and the estimated arrival. Without a row it keeps its place, blank.
 */
export default function DepartureRow({ row }: { row: BoardRow | null }) {
  if (!row) return <li className="departure-row" data-empty aria-hidden />
  const departs = row.departs?.digits ?? NO_TIME
  return (
    <li className="departure-row">
      <span className="departure-time">
        <span className="visually-hidden">
          {row.departs
            ? `Departs ${departs} ${row.departs.half ?? ''}`
            : 'Departure time not known yet'}
        </span>
        <SplitFlap text={departs.padStart(5, ' ')} length={5} />
        <small aria-hidden>{row.departs?.half}</small>
      </span>
      <span className="departure-to">
        <strong>{row.to}</strong>
        <span className="departure-kind">{row.kind}</span>
      </span>
      <span className="departure-arrives">{row.arrives ?? NO_TIME}</span>
    </li>
  )
}
