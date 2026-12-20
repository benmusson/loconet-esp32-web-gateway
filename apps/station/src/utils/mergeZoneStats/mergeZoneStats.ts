import type { TrainZoneStats } from '@loconet-gateway/api'

import type { ZoneStat } from '../zoneStats'

/**
 * Per-zone figures with the gateway's own, kept since it started, in place of those worked out in
 * this browser wherever the gateway has them.
 * @param page Figures from the sensor hits this browser saw.
 * @param gateway The gateway's figures per zone, when it reports them.
 */
export default function mergeZoneStats(
  page: readonly ZoneStat[],
  gateway: readonly TrainZoneStats[] | undefined
): ZoneStat[] {
  return page.map((stat, index) => {
    const own = gateway?.[index]
    if (!own) return stat
    return {
      ...stat,
      lastAt: own.entered_ms ?? stat.lastAt,
      lastGap: own.last_trip_ms ?? stat.lastGap,
      averageGap: own.average_trip_ms ?? stat.averageGap,
    }
  })
}
