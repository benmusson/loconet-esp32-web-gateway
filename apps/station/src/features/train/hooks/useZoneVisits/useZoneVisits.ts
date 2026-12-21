/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone } from '@loconet-web-gateway/api'
import { useMemo } from 'react'

import useGateway from '../../../../hooks/useGateway'
import zoneVisits, { type ZoneVisit } from '../../utils/zoneVisits'

/**
 * The times the train entered its zones, oldest first, from the sensor hits this browser saw.
 * @param zones The train's zones, in the order it passes them running forward.
 */
export default function useZoneVisits(
  zones: readonly TrainZone[]
): ZoneVisit[] {
  const hits = useGateway((state) => state.sensorHits)
  return useMemo(() => zoneVisits(hits, zones), [hits, zones])
}
