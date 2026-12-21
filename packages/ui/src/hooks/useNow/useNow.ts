/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useEffect, useState } from 'react'

/**
 * The current time in ms since the epoch, updated every `interval` ms.
 * @param interval How often to update.
 */
export default function useNow(interval: number): number {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), interval)
    return () => clearInterval(timer)
  }, [interval])
  return now
}
