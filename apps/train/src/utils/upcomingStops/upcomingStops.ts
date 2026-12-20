import type { TrainConfig, TrainStatus } from '@loconet-gateway/api'

import nextStation from '../nextStation'
import zoneName from '../zoneName'

export interface UpcomingStop {
  zone: number
  name: string
  station: boolean
  next: boolean
  inMs: number | null
}

/**
 * The next few zones in travel order, with how long until the train gets to each: the
 * gateway's average trip to every zone on the way, plus the wait at stations passed and what is
 * left of the current wait. Times are left out until every average on the way is known.
 * @param train The train status.
 * @param config The train configuration.
 * @param count How many zones to list.
 */
export default function upcomingStops(
  train: TrainStatus,
  config: TrainConfig,
  count = 4
): UpcomingStop[] {
  const zones = config.zones.length
  if (train.zone === null || zones === 0) return []
  const nextStop = nextStation(config, train.zone)
  let elapsed: number | null = train.departs_in_ms ?? 0
  return Array.from({ length: Math.min(count, zones) }, (_, step) => {
    const zone = (((train.zone ?? 1) - 1 + step + 1) % zones) + 1
    const trip = train.zones[zone - 1]?.average_trip_ms ?? null
    elapsed = elapsed === null || trip === null ? null : elapsed + trip
    const stop = {
      zone,
      name: zoneName(config, zone),
      station: config.zones[zone - 1]?.station ?? false,
      next: zone === nextStop,
      inMs: elapsed,
    }
    if (elapsed !== null && stop.station) {
      elapsed += (config.zones[zone - 1]?.dwell_s ?? 0) * 1000
    }
    return stop
  })
}
