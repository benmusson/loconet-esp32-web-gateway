/* SPDX-License-Identifier: GPL-3.0-or-later */
import { formatLocalTime } from '@loconet-web-gateway/common'

import useMinuteClock from '../../hooks/useMinuteClock'

/**
 * The station clock: the time here, updated as each minute begins.
 */
export default function StationClock() {
  const now = useMinuteClock()
  return (
    <time className="station-clock" dateTime={now.toISOString()}>
      {formatLocalTime(now)}
    </time>
  )
}
