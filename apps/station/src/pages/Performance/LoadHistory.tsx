/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { CSSProperties } from 'react'

import formatPercent from '../../features/performance/utils/formatPercent'
import {
  LOAD_HISTORY_LENGTH,
  type LoadPoint,
} from '../../features/performance/utils/loadHistory'

const MINUTES = 5

/** One core's load over the last few minutes, a column per reading, newest on the right. */
export default function LoadHistory({
  history,
  core,
}: {
  history: LoadPoint[]
  core: number
}) {
  const points = history.map((point) => ({
    at: point.at_us,
    load: point.loads[core] ?? 0,
  }))
  const loads = points.map((point) => point.load)
  const highest = loads.length > 0 ? Math.max(...loads) : 0
  const average =
    loads.length > 0
      ? loads.reduce((sum, load) => sum + load, 0) / loads.length
      : 0
  return (
    <figure className="load-history">
      <div
        className="load-history-columns"
        style={{ '--load-slots': LOAD_HISTORY_LENGTH } as CSSProperties}
        aria-hidden="true"
      >
        {points.map((point, index) => (
          <span
            key={point.at}
            style={{
              height: `${Math.max(2, point.load * 100)}%`,
              gridColumnStart:
                index === 0
                  ? LOAD_HISTORY_LENGTH - points.length + 1
                  : undefined,
            }}
          />
        ))}
      </div>
      <figcaption className="usage-bar-detail">
        {`Last ${MINUTES} minutes: average ${formatPercent(average)}, highest ${formatPercent(highest)}`}
      </figcaption>
    </figure>
  )
}
