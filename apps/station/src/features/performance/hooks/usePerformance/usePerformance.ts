/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Performance } from '@loconet-web-gateway/api'
import { gateway, gatewayKeys } from '@loconet-web-gateway/common'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'

import cpuLoad from '../../utils/cpuLoad'
import loadHistory, { type LoadPoint } from '../../utils/loadHistory'

/** How often the page reads the gateway's performance while it is open. */
export const PERFORMANCE_POLL_MS = 2000

/** The latest reading, the one before it and each core's load over the last few minutes. */
export interface PerformanceReadings {
  current: Performance | null
  previous: Performance | null
  history: LoadPoint[]
  error: Error | null
}

interface Kept {
  current: Performance | null
  previous: Performance | null
  history: LoadPoint[]
}

const EMPTY: Kept = { current: null, previous: null, history: [] }

function keep(kept: Kept, reading: Performance): Kept {
  if (kept.current === reading) return kept
  const load = kept.current ? cpuLoad(kept.current, reading) : null
  return {
    current: reading,
    previous: kept.current,
    history: load
      ? loadHistory(kept.history, {
          at_us: reading.uptime_us,
          loads: load.cores.map((core) => core.load),
        })
      : kept.history,
  }
}

/**
 * Read the gateway's performance every two seconds while the caller is mounted, keeping the reading before the latest
 * for rates and shares.
 */
export default function usePerformance(): PerformanceReadings {
  const query = useQuery({
    queryKey: [...gatewayKeys.all, 'performance'],
    queryFn: () => gateway.getPerformance(),
    refetchInterval: PERFORMANCE_POLL_MS,
    gcTime: 0,
  })
  const [kept, setKept] = useState(EMPTY)
  useEffect(() => {
    const reading = query.data
    if (reading) setKept((earlier) => keep(earlier, reading))
  }, [query.data])
  return { ...kept, error: query.error }
}
