import type { TrainZone } from '@loconet-gateway/api'
import { useMemo } from 'react'

import lapTimes, { type Lap } from '../../utils/lapTimes'
import mergeZoneStats from '../../utils/mergeZoneStats'
import zoneStats, { type ZoneStat } from '../../utils/zoneStats'
import zoneVisits, { type ZoneVisit } from '../../utils/zoneVisits'
import useGateway from '../useGateway'

export interface TrainTimings {
  visits: ZoneVisit[]
  stats: ZoneStat[]
  laps: Lap[]
  fromGateway: boolean
}

/**
 * The train's zone visits and laps worked out from the sensor hits this browser saw, and per-zone
 * timings taken from the gateway, which keeps them since it started, where it reports them.
 * @param zones The train's zones, in the order it passes them.
 */
export default function useTrainTimings(
  zones: readonly TrainZone[]
): TrainTimings {
  const hits = useGateway((state) => state.sensorHits)
  const gatewayZones = useGateway((state) => state.train?.zones)
  return useMemo(() => {
    const visits = zoneVisits(hits, zones)
    return {
      visits,
      stats: mergeZoneStats(zoneStats(visits, zones.length), gatewayZones),
      laps: lapTimes(visits),
      fromGateway: (gatewayZones?.length ?? 0) > 0,
    }
  }, [hits, zones, gatewayZones])
}
