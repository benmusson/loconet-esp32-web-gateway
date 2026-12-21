/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useEffect, useState } from 'react'

import departureSeconds from '../../utils/departureSeconds'

/**
 * Whole seconds until a departure, counting down locally between updates. It re-renders only
 * when the number shown changes, once a second, on the second.
 * @param departsInMs `departs_in_ms` from the last train status, or null when not waiting.
 * @param receivedAt The browser time that status arrived.
 */
export default function useCountdownSeconds(
  departsInMs: number | null,
  receivedAt: number | null
): number | null {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    if (departsInMs === null || receivedAt === null) return
    const departsAt = receivedAt + departsInMs
    let timer = 0
    const tick = () => {
      const current = Date.now()
      setNow(current)
      const left = departsAt - current
      if (left <= 0) return
      timer = window.setTimeout(tick, (left % 1_000) + 1)
    }
    tick()
    return () => window.clearTimeout(timer)
  }, [departsInMs, receivedAt])
  return departureSeconds(departsInMs, receivedAt, now)
}
