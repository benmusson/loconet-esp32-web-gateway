/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useEffect, useState } from 'react'

const MINUTE_MS = 60_000

/**
 * The browser time, updated as each minute begins, for a clock showing hours and minutes.
 */
export default function useMinuteClock(): Date {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    let timer = 0
    const tick = () => {
      const current = new Date()
      setNow(current)
      timer = window.setTimeout(
        tick,
        MINUTE_MS - (current.getTime() % MINUTE_MS)
      )
    }
    timer = window.setTimeout(tick, MINUTE_MS - (Date.now() % MINUTE_MS))
    return () => window.clearTimeout(timer)
  }, [])
  return now
}
