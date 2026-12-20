import type { TrainZone } from '@loconet-gateway/api'
import { useMemo } from 'react'

import lapTimes, { type Lap } from '../../utils/lapTimes'
import zoneStats, { type ZoneStat } from '../../utils/zoneStats'
import zoneVisits, { type ZoneVisit } from '../../utils/zoneVisits'
import useGateway from '../useGateway'

export interface TrainTimings {
  visits: ZoneVisit[]
  stats: ZoneStat[]
  laps: Lap[]
}

/**
 * The train's zone visits, per-zone timings and laps, worked out from the sensor hits seen since
 * this page opened.
 * @param zones The train's zones, in the order it passes them.
 */
export default function useTrainTimings(
  zones: readonly TrainZone[]
): TrainTimings {
  const hits = useGateway((state) => state.sensorHits)
  return useMemo(() => {
    const visits = zoneVisits(hits, zones)
    return {
      visits,
      stats: zoneStats(visits, zones.length),
      laps: lapTimes(visits),
    }
  }, [hits, zones])
}
