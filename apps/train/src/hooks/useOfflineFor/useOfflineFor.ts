/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ConnectionState } from '@loconet-web-gateway/ui'
import { useEffect, useState } from 'react'

/**
 * How long the live connection has been down, in milliseconds, ticking each second; null while
 * it is up or connecting.
 * @param connection The live connection's state.
 */
export default function useOfflineFor(
  connection: ConnectionState
): number | null {
  const [since, setSince] = useState<number | null>(null)
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    if (connection !== 'closed') {
      setSince(null)
      return
    }
    setSince((last) => last ?? Date.now())
    const timer = setInterval(() => setNow(Date.now()), 1_000)
    return () => clearInterval(timer)
  }, [connection])
  return since === null ? null : Math.max(0, now - since)
}
