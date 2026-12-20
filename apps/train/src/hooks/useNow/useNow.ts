import { useEffect, useState } from 'react'

/**
 * The browser time, updated on an interval while `active`, for countdowns.
 * @param active Whether to keep ticking.
 * @param intervalMs How often to update.
 */
export default function useNow(active: boolean, intervalMs = 250): number {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    if (!active) return
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(timer)
  }, [active, intervalMs])
  return now
}
