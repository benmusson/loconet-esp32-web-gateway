/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone } from '@loconet-web-gateway/api'

import type { SensorHit } from '../../../../store'
import zonesBySensor from '../../../../utils/zonesBySensor'

export interface ZoneVisit {
  zone: number
  at: number
  gap: number | null
}

/**
 * The times the train entered a zone, oldest first, from the hits on the zones' sensors. Repeated
 * hits on the zone the train is already in are left out, and each visit has the time since the
 * one before.
 * @param hits Sensor hits, oldest first.
 * @param zones The zones in the order the train passes them.
 */
export default function zoneVisits(
  hits: readonly SensorHit[],
  zones: readonly TrainZone[]
): ZoneVisit[] {
  const bySensor = zonesBySensor(zones)
  const visits: ZoneVisit[] = []
  for (const hit of hits) {
    const zone = bySensor.get(hit.address)
    if (!zone) continue
    const last = visits.at(-1)
    if (last?.zone === zone.number) continue
    visits.push({
      zone: zone.number,
      at: hit.at,
      gap: last ? hit.at - last.at : null,
    })
  }
  return visits
}
